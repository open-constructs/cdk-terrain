// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";
import { Errors, logger } from "@cdktn/commons";
import { SynthStack, SynthesizedStack } from "../../lib/synth-stack";

jest.mock("@cdktn/commons", () => ({
  ...jest.requireActual("@cdktn/commons"),
  sendTelemetry: jest.fn().mockResolvedValue(undefined),
  flushTelemetry: jest.fn().mockResolvedValue(undefined),
}));

function stack(content: string): SynthesizedStack {
  return {
    name: "stack",
    dependencies: [],
    annotations: [],
    content,
    constructPath: ".",
    synthesizedStackPath: ".",
    workingDirectory: ".",
    stackMetadataPath: ".",
  };
}

describe("SynthStack.telemetryPayload", () => {
  // not the privacy boundary: the payload still carries the stack name and
  // the ids inside imports/moved; sendStackTelemetry reduces it to counts
  it("extracts the metadata block and required providers per stack", () => {
    const metadata = {
      version: "0.21.0",
      stackName: "prod-vpc",
      backend: "local",
    };
    const requiredProviders = { aws: { source: "aws", version: "~> 5.0" } };
    const payload = SynthStack.telemetryPayload([
      stack(
        JSON.stringify({
          "//": { metadata, outputs: {} },
          terraform: { required_providers: requiredProviders },
          resource: { aws_s3_bucket: { bucket: { bucket: "name" } } },
        }),
      ),
      // HCL output: the content is the metadata file, without a terraform block
      stack(JSON.stringify({ "//": { metadata, outputs: {} } })),
    ]);

    expect(payload).toEqual({
      stackMetadata: [metadata, metadata],
      requiredProviders: [requiredProviders, {}],
    });
  });

  it("yields empty entries for content without metadata", () => {
    expect(SynthStack.telemetryPayload([stack("{}")])).toEqual({
      stackMetadata: [{}],
      requiredProviders: [{}],
    });
  });
});

describe("SynthStack.synth forwards bundlingStacks as CDKTF_CONTEXT_JSON (#617)", () => {
  let outdir: string;

  beforeEach(() => {
    outdir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-synth-stack-"));
  });

  afterEach(() => {
    fs.removeSync(outdir);
  });

  // The app command below just records the context it was handed and writes
  // an empty-but-valid manifest so SynthStack.synth can read it back. The
  // script is written to a file rather than passed via `-e` to avoid a mess
  // of nested shell/JS quoting around the temp-dir paths.
  const appThatRecordsContext = (contextPath: string) => {
    const scriptPath = path.join(outdir, "record-context.js");
    fs.writeFileSync(
      scriptPath,
      `
      const fs = require("fs");
      const path = require("path");
      fs.writeFileSync(${JSON.stringify(contextPath)}, process.env.CDKTF_CONTEXT_JSON);
      fs.writeFileSync(
        path.join(${JSON.stringify(outdir)}, "manifest.json"),
        JSON.stringify({ version: "0.0", stacks: {} }),
      );
      `,
    );
    return `node ${JSON.stringify(scriptPath)}`;
  };

  it("omits the context key when bundlingStacks is undefined (no stack selector given)", async () => {
    const contextPath = path.join(outdir, "context.json");
    await SynthStack.synth(
      new AbortController().signal,
      appThatRecordsContext(contextPath),
      outdir,
    );

    const context = JSON.parse(fs.readFileSync(contextPath, "utf-8"));
    expect(context).not.toHaveProperty("cdktn:bundlingStacks");
  });

  it("omits the context key when bundlingStacks is an empty array (variadic positional given no stacks)", async () => {
    const contextPath = path.join(outdir, "context.json");
    await SynthStack.synth(
      new AbortController().signal,
      appThatRecordsContext(contextPath),
      outdir,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      [],
    );

    const context = JSON.parse(fs.readFileSync(contextPath, "utf-8"));
    expect(context).not.toHaveProperty("cdktn:bundlingStacks");
  });

  it("forwards a non-empty bundlingStacks selector as the context key", async () => {
    const contextPath = path.join(outdir, "context.json");
    await SynthStack.synth(
      new AbortController().signal,
      appThatRecordsContext(contextPath),
      outdir,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      ["stack-a"],
    );

    const context = JSON.parse(fs.readFileSync(contextPath, "utf-8"));
    expect(context["cdktn:bundlingStacks"]).toEqual(["stack-a"]);
  });
});

describe("SynthStack.synth failure paths count the run before exiting", () => {
  const commons = jest.requireMock("@cdktn/commons") as {
    sendTelemetry: jest.Mock;
    flushTelemetry: jest.Mock;
  };
  let outdir: string;
  let exitSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    outdir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-synth-stack-"));
    commons.sendTelemetry.mockClear();
    commons.flushTelemetry.mockClear();
    // a real exit would end jest; the sentinel stops synth where exit would
    exitSpy = jest.spyOn(process, "exit").mockImplementation(((
      code: number,
    ) => {
      throw new Error(`exit ${code}`);
    }) as never);
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    exitSpy.mockRestore();
    errorSpy.mockRestore();
    fs.removeSync(outdir);
    Errors.setScope("unknown");
  });

  it.each([
    ["the app exits non-zero", 'node -e "process.exit(1)"'],
    ["the app never writes a manifest", 'node -e ""'],
  ])(
    "emits one cli.command.error under the running command, flushes, then exits 1 when %s",
    async (_case, app) => {
      // a deploy's synth: the deploy is the run that failed
      Errors.setScope("deploy");
      await expect(
        SynthStack.synth(new AbortController().signal, app, outdir),
      ).rejects.toThrow("exit 1");

      expect(commons.sendTelemetry).toHaveBeenCalledTimes(1);
      expect(commons.sendTelemetry).toHaveBeenCalledWith(
        "deploy",
        expect.objectContaining({ error: true, errorType: "unexpected" }),
      );
      expect(commons.flushTelemetry).toHaveBeenCalledTimes(1);
      expect(commons.sendTelemetry.mock.invocationCallOrder[0]).toBeLessThan(
        commons.flushTelemetry.mock.invocationCallOrder[0],
      );
      expect(exitSpy).toHaveBeenCalledWith(1);
    },
  );
});

describe("SynthStack.synth prints the app's stderr once", () => {
  const STDERR_MARKER = "stderr-marker";
  let outdir: string;
  let printed: string[];
  let spies: jest.SpyInstance[];

  beforeEach(() => {
    // CDKTF_LOG_LEVEL=debug in the environment would echo stderr a second time
    logger.setLevel("INFO");
    outdir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-synth-stack-"));
    printed = [];
    spies = [
      // the logger writes to stdout, the failure summary to console.error
      jest.spyOn(process.stdout, "write").mockImplementation((chunk) => {
        printed.push(String(chunk));
        return true;
      }),
      jest.spyOn(console, "error").mockImplementation((message) => {
        printed.push(String(message));
      }),
      jest.spyOn(process, "exit").mockImplementation((code) => {
        throw new Error(`exit ${code}`);
      }),
    ];
  });

  afterEach(() => {
    spies.forEach((spy) => spy.mockRestore());
    fs.removeSync(outdir);
    logger.useDefaultLevel();
  });

  // A script file, because the failure summary echoes the app command
  const appThatWritesToStderr = (exitCode: number) => {
    const scriptPath = path.join(outdir, "app.js");
    fs.writeFileSync(
      scriptPath,
      `
      require("fs").writeFileSync(
        ${JSON.stringify(path.join(outdir, "manifest.json"))},
        JSON.stringify({ version: "0.0", stacks: {} }),
      );
      console.error(${JSON.stringify(STDERR_MARKER)});
      process.exitCode = ${exitCode};
      `,
    );
    return `node ${JSON.stringify(scriptPath)}`;
  };

  const timesPrinted = () => printed.join("").split(STDERR_MARKER).length - 1;

  it("when the app fails", async () => {
    await expect(
      SynthStack.synth(
        new AbortController().signal,
        appThatWritesToStderr(1),
        outdir,
      ),
    ).rejects.toThrow("exit 1");

    expect(timesPrinted()).toBe(1);
  });

  it("when the app succeeds", async () => {
    await SynthStack.synth(
      new AbortController().signal,
      appThatWritesToStderr(0),
      outdir,
    );

    expect(timesPrinted()).toBe(1);
  });
});

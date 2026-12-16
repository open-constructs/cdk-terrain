// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";
import {
  seedTerraformCliProbeForTests,
  selectTerraformBinaryForProject,
  terraformBinaryName,
} from "./terraform";

const originalBinaryName = process.env.TERRAFORM_BINARY_NAME;
afterEach(() => {
  if (originalBinaryName === undefined)
    delete process.env.TERRAFORM_BINARY_NAME;
  else process.env.TERRAFORM_BINARY_NAME = originalBinaryName;
});

// Points TERRAFORM_BINARY_NAME at a fixture script for the test and loads a
// fresh module copy, as the CLI bundle does; the probe itself is cached on
// globalThis and reset per test.
function loadProbe(binary: string) {
  process.env.TERRAFORM_BINARY_NAME = binary;
  let terraform: typeof import("./terraform");
  let sentry: typeof import("@sentry/node");
  jest.isolateModules(() => {
    terraform = jest.requireActual("./terraform");
    sentry = jest.requireActual("@sentry/node");
  });
  return { ...terraform!, sentry: sentry! };
}

// Which product counts as "only OpenTofu" is covered with registryForTargetVersions.
describe("selectTerraformBinaryForProject", () => {
  const originalCwd = process.cwd();
  let projectDir: string;
  const opentofuOnly = JSON.stringify({
    targetVersions: { opentofu: ">=1.6.0" },
  });

  beforeEach(() => {
    delete process.env.TERRAFORM_BINARY_NAME;
    projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-tf-select-"));
    process.chdir(projectDir);
  });

  afterEach(() => {
    process.chdir(originalCwd);
    fs.removeSync(projectDir);
  });

  const writeConfig = (content: string) =>
    fs.writeFileSync(path.join(projectDir, "cdktf.json"), content);

  it("runs tofu for a project that targets only OpenTofu", () => {
    writeConfig(opentofuOnly);

    selectTerraformBinaryForProject();

    expect(terraformBinaryName()).toBe("tofu");
  });

  it("runs tofu from a subdirectory of the project", () => {
    writeConfig(opentofuOnly);
    const subdirectory = path.join(projectDir, "src", "stacks");
    fs.mkdirpSync(subdirectory);
    process.chdir(subdirectory);

    selectTerraformBinaryForProject();

    expect(terraformBinaryName()).toBe("tofu");
  });

  it.each([
    [
      "a project that targets both",
      JSON.stringify({
        targetVersions: { terraform: ">=1.5.7", opentofu: ">=1.6.0" },
      }),
    ],
    ["an unreadable cdktf.json", "{ not json"],
    ["no cdktf.json", undefined],
  ])("keeps terraform for %s", (_name, content) => {
    if (content !== undefined) writeConfig(content);

    selectTerraformBinaryForProject();

    expect(terraformBinaryName()).toBe("terraform");
  });

  it("leaves an explicit TERRAFORM_BINARY_NAME alone", () => {
    writeConfig(opentofuOnly);
    process.env.TERRAFORM_BINARY_NAME = "tofu1.12.6";

    selectTerraformBinaryForProject();

    expect(terraformBinaryName()).toBe("tofu1.12.6");
  });
});

describe("terraform binary probe", () => {
  let fixtureDir: string;
  const originalCheckpointDisable = process.env.CHECKPOINT_DISABLE;

  // `#!/bin/sh` fixtures are POSIX-only (CI runs on ubuntu)
  function fakeBinary(name: string, output: string): string {
    const file = path.join(fixtureDir, name);
    const calls = path.join(fixtureDir, `${name}.calls`);
    fs.writeFileSync(
      file,
      `#!/bin/sh\necho x >> "${calls}"\nprintf '%s\\n' "${output}"\n`,
      { mode: 0o755 },
    );
    return file;
  }

  function spawnCount(binary: string): number {
    const calls = `${binary}.calls`;
    return fs.existsSync(calls)
      ? fs.readFileSync(calls, "utf8").trim().split("\n").length
      : 0;
  }

  beforeEach(() => {
    fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-tf-probe-"));
    seedTerraformCliProbeForTests();
    delete process.env.CHECKPOINT_DISABLE;
  });

  afterEach(() => {
    fs.removeSync(fixtureDir);
    seedTerraformCliProbeForTests();
    if (originalCheckpointDisable === undefined) {
      delete process.env.CHECKPOINT_DISABLE;
    } else {
      process.env.CHECKPOINT_DISABLE = originalCheckpointDisable;
    }
  });

  it("spawns plain `version` once per process, on first use, across module copies, and parses it", async () => {
    const binary = fakeBinary(
      "terraform",
      "Terraform v1.12.6\non darwin_arm64\n\nYour version of Terraform is out of date!",
    );
    const first = loadProbe(binary);
    const second = loadProbe(binary);
    expect(spawnCount(binary)).toBe(0);

    const [probe, , version] = await Promise.all([
      first.terraformCli(),
      second.terraformCli(),
      first.terraformVersion(),
      second.terraformVersion(),
    ]);
    expect(probe).toEqual({ name: "terraform", version: "1.12.6" });
    expect(version).toBe("1.12.6");
    await expect(second.terraformCli()).resolves.toEqual(probe);
    expect(spawnCount(binary)).toBe(1);
  });

  // the probe is shared by every consumer in the process: a rejection would
  // surface on every command, and `cdktn debug` prints the resolved value
  it("resolves to missing (never rejects) and counts no cli.error when the binary cannot be spawned", async () => {
    const { terraformCli, terraformVersion, sentry } = loadProbe(
      path.join(fixtureDir, "does-not-exist"),
    );
    const count = jest.spyOn(sentry.metrics, "count");

    await expect(terraformCli()).resolves.toEqual({ name: "missing" });
    await expect(terraformVersion()).resolves.toBeUndefined();
    expect(count).not.toHaveBeenCalled();
  });

  it("resolves to unknown when `version` outlives the timeout", async () => {
    const binary = path.join(fixtureDir, "terraform");
    fs.writeFileSync(binary, "#!/bin/sh\nexec sleep 10\n", { mode: 0o755 });
    const { terraformCli } = loadProbe(binary);

    const started = Date.now();
    await expect(terraformCli()).resolves.toEqual({ name: "unknown" });
    // well under the fixture's 10s sleep: the probe was killed, not awaited
    expect(Date.now() - started).toBeLessThan(9000);
  }, 15000);

  it("resolves to unknown, and prints nothing, when `version` exits non-zero", async () => {
    const binary = path.join(fixtureDir, "terraform");
    fs.writeFileSync(binary, "#!/bin/sh\necho 'version failed' >&2\nexit 1\n", {
      mode: 0o755,
    });
    const { terraformCli } = loadProbe(binary);
    const stdout = jest.spyOn(process.stdout, "write").mockReturnValue(true);
    const stderr = jest.spyOn(process.stderr, "write").mockReturnValue(true);

    try {
      await expect(terraformCli()).resolves.toEqual({ name: "unknown" });
      expect([...stdout.mock.calls, ...stderr.mock.calls].join()).not.toContain(
        "version failed",
      );
    } finally {
      stdout.mockRestore();
      stderr.mockRestore();
    }
  });

  // validateInstalledBinary must not pass a binary it could not check.
  it("identifies a binary whose `version` outlives the telemetry probe's timeout", async () => {
    const binary = path.join(fixtureDir, "terraform");
    fs.writeFileSync(binary, "#!/bin/sh\nsleep 2\necho 'Terraform v1.12.6'\n", {
      mode: 0o755,
    });
    const { identifyTerraformCli } = loadProbe(binary);

    await expect(identifyTerraformCli()).resolves.toEqual({
      name: "terraform",
      version: "1.12.6",
    });
  }, 10000);
});

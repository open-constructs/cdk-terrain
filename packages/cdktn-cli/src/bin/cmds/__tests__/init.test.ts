/**
 * Copyright (c) HashiCorp, Inc.
 * SPDX-License-Identifier: MPL-2.0
 */

import yargs from "yargs";
import { logger } from "@cdktn/commons";
import initCommand from "../init";
import { readPackageJson } from "../helper/utilities";

function parseInit(args: string[]) {
  return initCommand
    .builder(yargs([]).exitProcess(false))
    .parseSync(args) as Record<string, any>;
}

describe("init version options", () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    warnSpy = jest.spyOn(logger, "warn").mockImplementation(() => logger);
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it("falls back to the CLI's own version", () => {
    const argv = parseInit([]);
    expect(argv.cdktnVersion).toBe(readPackageJson().version);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("reads --cdktn-version without a deprecation warning", () => {
    const argv = parseInit(["--cdktn-version", "1.2.3"]);
    expect(argv.cdktnVersion).toBe("1.2.3");
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("uses the deprecated --cdktf-version value and warns", () => {
    const argv = parseInit(["--cdktf-version", "1.2.3"]);
    expect(argv.cdktnVersion).toBe("1.2.3");
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("--cdktf-version is deprecated"),
    );
  });

  it("prefers --cdktn-version when both are passed", () => {
    const argv = parseInit([
      "--cdktn-version",
      "2.0.0",
      "--cdktf-version",
      "1.2.3",
    ]);
    expect(argv.cdktnVersion).toBe("2.0.0");
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("--cdktf-version is deprecated"),
    );
  });
});

describe("init backend options", () => {
  let infoSpy: jest.SpyInstance;

  beforeEach(() => {
    infoSpy = jest.spyOn(logger, "info").mockImplementation(() => logger);
  });

  afterEach(() => {
    infoSpy.mockRestore();
  });

  it("defaults to local without requiring --local or remote flags", () => {
    const argv = parseInit([]);
    expect(argv.local).toBeUndefined();
    expect(argv.cloud).toBeUndefined();
    expect(argv.tfeHostname).toBeUndefined();
    expect(infoSpy).not.toHaveBeenCalled();
  });

  it("keeps --local as a deprecated no-op and says so", () => {
    const argv = parseInit(["--local"]);
    expect(argv.local).toBe(true);
    expect(infoSpy).toHaveBeenCalledWith(
      "ℹ --local is now the default and can be omitted.",
    );
  });

  it("accepts --cloud as the remote opt-in for app.terraform.io", () => {
    const argv = parseInit(["--cloud"]);
    expect(argv.cloud).toBe(true);
    expect(infoSpy).not.toHaveBeenCalled();
  });

  it("accepts --tfe-hostname as the remote opt-in", () => {
    const argv = parseInit(["--tfe-hostname", "tfe.example.com"]);
    expect(argv.tfeHostname).toBe("tfe.example.com");
    expect(infoSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", ["--tfe-hostname"]],
    ["empty", ["--tfe-hostname="]],
    ["whitespace-only", ["--tfe-hostname", "   "]],
    [
      "repeated",
      ["--tfe-hostname", "a.example.com", "--tfe-hostname", "b.example.com"],
    ],
  ])("rejects a %s --tfe-hostname value with a Usage error", (_label, args) => {
    expect(() => parseInit(args)).toThrow(
      expect.objectContaining({
        __type: "Usage",
        message: expect.stringContaining(
          "requires a single, non-empty hostname",
        ),
      }),
    );
  });

  it.each([
    ["--cloud", ["--local", "--cloud"]],
    ["--tfe-hostname", ["--local", "--tfe-hostname", "tfe.example.com"]],
  ])("rejects --local combined with %s", (_flag, args) => {
    expect(() => parseInit(args)).toThrow(/mutually exclusive/);
  });

  it("rejects --cloud combined with --tfe-hostname", () => {
    expect(() =>
      parseInit(["--cloud", "--tfe-hostname", "tfe.example.com"]),
    ).toThrow(/mutually exclusive/);
  });
});

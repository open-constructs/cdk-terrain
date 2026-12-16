// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";
import { logger, terraformBinaryName } from "@cdktn/commons";

const mockVersion = jest.fn();
jest.mock("@cdktn/cli-core", () => ({
  ...jest.requireActual("@cdktn/cli-core"),
  TerraformCli: jest.fn().mockImplementation(() => ({
    version: () => mockVersion(),
  })),
}));

import { getTerraformVersion, terraformCheck } from "../terraform-check";

describe("terraformCheck", () => {
  let workdir: string;
  const originalCwd = process.cwd();
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    workdir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-tf-check-"));
    process.chdir(workdir);
    mockVersion.mockResolvedValue("Terraform v1.5.0");
    warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    process.chdir(originalCwd);
    fs.removeSync(workdir);
  });

  it("resolves on a supported version and warns on an old one", async () => {
    await expect(terraformCheck()).resolves.toBeUndefined();
    expect(warnSpy).not.toHaveBeenCalled();

    mockVersion.mockResolvedValue("Terraform v1.1.0");
    await expect(terraformCheck()).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("unsupported Terraform version [1.1.0]"),
    );
  });

  it("reads the version OpenTofu prints", async () => {
    mockVersion.mockResolvedValue("OpenTofu v1.6.0\non windows_amd64\n");
    await expect(getTerraformVersion()).resolves.toBe("1.6.0");
  });

  it("logs a missing binary at debug and other failures at info", async () => {
    const infoSpy = jest.spyOn(logger, "info").mockImplementation(() => {});
    const debugSpy = jest.spyOn(logger, "debug").mockImplementation(() => {});

    try {
      mockVersion.mockRejectedValue(
        Object.assign(new Error(`spawn ${terraformBinaryName()} ENOENT`), {
          code: "ENOENT",
          path: terraformBinaryName(),
        }),
      );
      await expect(getTerraformVersion()).resolves.toBeNull();
      expect(infoSpy).not.toHaveBeenCalled();
      expect(debugSpy).toHaveBeenCalledWith(
        expect.stringContaining("Unable to determine Terraform version"),
      );

      mockVersion.mockRejectedValue(new Error("Terraform CLI not present"));
      await expect(getTerraformVersion()).resolves.toBeNull();
      expect(infoSpy).toHaveBeenCalledWith(
        expect.stringContaining("Terraform CLI not present"),
      );

      // a binary that is there but fails keeps its stderr, carried by the cause
      mockVersion.mockRejectedValue(
        Object.assign(new Error("Terraform CLI not present"), {
          cause: new Error("BROKEN: licence check failed"),
        }),
      );
      await expect(getTerraformVersion()).resolves.toBeNull();
      expect(infoSpy).toHaveBeenLastCalledWith(
        expect.stringContaining("BROKEN: licence check failed"),
      );
    } finally {
      infoSpy.mockRestore();
      debugSpy.mockRestore();
    }
  });

  it("throws a Usage error for a legacy terraform.tfstate instead of exiting", async () => {
    fs.writeFileSync(path.join(workdir, "terraform.tfstate"), "{}");
    const exitSpy = jest
      .spyOn(process, "exit")
      .mockImplementation((() => undefined) as never);

    try {
      await expect(terraformCheck()).rejects.toMatchObject({ __type: "Usage" });
      expect(exitSpy).not.toHaveBeenCalled();
    } finally {
      exitSpy.mockRestore();
    }
  });
});

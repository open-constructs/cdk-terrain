// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";

const mockAskToLogin = jest.fn();
const mockTerraformLogin = jest.fn();
jest.mock("../terraform-login", () => ({
  TerraformLogin: class {
    constructor(hostname: string) {
      mockTerraformLogin(hostname);
    }
    askToLogin(nonInteractive: boolean) {
      return mockAskToLogin(nonInteractive);
    }
  },
}));

jest.mock("@inquirer/prompts", () => ({
  ...jest.requireActual("@inquirer/prompts"),
  confirm: jest.fn(),
  select: jest.fn(),
  input: jest.fn(),
}));

const mockGetOrganizationIds = jest.fn();
const mockIsExistingWorkspaceWithName = jest.fn();
jest.mock("../terraform-cloud-client", () => ({
  getOrganizationIds: (...args: unknown[]) => mockGetOrganizationIds(...args),
  isExistingWorkspaceWithName: (...args: unknown[]) =>
    mockIsExistingWorkspaceWithName(...args),
}));

jest.mock("../terraform-check", () => ({
  getTerraformVersion: jest.fn().mockResolvedValue(undefined),
  terraformCheck: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@npmcli/ci-detect", () => () => false);

const mockInitLib = jest.fn();
jest.mock("@cdktn/cli-core", () => ({
  ...jest.requireActual("@cdktn/cli-core"),
  init: (...args: unknown[]) => mockInitLib(...args),
  initializErrorReporting: jest.fn().mockResolvedValue(undefined),
}));

import { confirm, input, select } from "@inquirer/prompts";
import { logger } from "@cdktn/commons";
import { RunInitOptions, runInit } from "../init";

const localStateWarning =
  "⚠ Using local state (terraform.<stack>.tfstate). Not recommended for teams — see https://cdktn.io/docs/concepts/remote-backends to switch to S3 / GCS / AzureRM / HCP / a TACO.";

describe("init backend defaults", () => {
  let destination: string;
  let warnSpy: jest.SpyInstance;
  let logSpy: jest.SpyInstance;

  const run = (options: Partial<RunInitOptions> = {}) =>
    runInit({
      destination,
      nonInteractive: true,
      template: "typescript",
      projectName: "test",
      projectDescription: "test",
      fromTerraformProject: "no",
      enableCrashReporting: false,
      enableUsageTelemetry: false,
      providers: ["aws"],
      ...options,
    });

  const expectLocalProject = () => {
    expect(mockInitLib).toHaveBeenCalledWith(
      expect.objectContaining({
        projectInfo: expect.objectContaining({
          OrganizationName: "",
          WorkspaceName: "",
          TerraformRemoteHostname: "",
        }),
      }),
    );
  };

  beforeEach(() => {
    destination = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-init-backend-"));
    mockInitLib.mockReset().mockImplementation(async () => {
      fs.writeJsonSync(path.join(destination, "cdktf.json"), {
        language: "typescript",
        app: "npx tsx main.ts",
      });
      return false;
    });
    mockTerraformLogin.mockReset();
    mockAskToLogin.mockReset();
    mockGetOrganizationIds.mockReset();
    mockIsExistingWorkspaceWithName.mockReset();
    (confirm as jest.Mock).mockReset();
    (select as jest.Mock).mockReset();
    (input as jest.Mock).mockReset();
    warnSpy = jest.spyOn(logger, "warn").mockImplementation(() => logger);
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    logSpy.mockRestore();
    fs.removeSync(destination);
  });

  it("defaults to local state without login or the cloud prompt and warns", async () => {
    await run();

    expect(mockTerraformLogin).not.toHaveBeenCalled();
    expect(mockAskToLogin).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Would you like to use Terraform Cloud?",
      }),
    );
    expect(warnSpy).toHaveBeenCalledWith(localStateWarning);
    expectLocalProject();
  });

  it("suppresses the local state warning when silent", async () => {
    await run({ silent: true });

    expect(warnSpy).not.toHaveBeenCalled();
    expect(mockTerraformLogin).not.toHaveBeenCalled();
    expectLocalProject();
  });

  it("treats the deprecated --local option as local state and warns", async () => {
    await run({ local: true });

    expect(mockTerraformLogin).not.toHaveBeenCalled();
    expect(mockAskToLogin).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith(localStateWarning);
    expectLocalProject();
  });

  describe("remote opt-in", () => {
    beforeEach(() => {
      mockAskToLogin.mockResolvedValue("token-123");
      mockGetOrganizationIds.mockResolvedValue(["org"]);
      mockIsExistingWorkspaceWithName.mockResolvedValue(false);
      (select as jest.Mock).mockResolvedValue("org");
      (input as jest.Mock).mockResolvedValue("workspace");
    });

    it("uses Terraform Cloud when --cloud is passed", async () => {
      await run({ cloud: true });

      expect(mockTerraformLogin).toHaveBeenCalledWith("app.terraform.io");
      expect(mockAskToLogin).toHaveBeenCalledWith(true);
      expect(confirm).not.toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Would you like to use Terraform Cloud?",
        }),
      );
      expect(mockGetOrganizationIds).toHaveBeenCalledWith(
        "app.terraform.io",
        "token-123",
      );
      expect(warnSpy).not.toHaveBeenCalled();
      expect(mockInitLib).toHaveBeenCalledWith(
        expect.objectContaining({
          projectInfo: expect.objectContaining({
            OrganizationName: "org",
            WorkspaceName: "workspace",
            TerraformRemoteHostname: "app.terraform.io",
          }),
        }),
      );
    });

    it("uses the custom hostname when --tfe-hostname is passed", async () => {
      await run({ tfeHostname: "tfe.example.com" });

      expect(mockTerraformLogin).toHaveBeenCalledWith("tfe.example.com");
      expect(mockAskToLogin).toHaveBeenCalledWith(true);
      expect(confirm).not.toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Would you like to use Terraform Cloud?",
        }),
      );
      expect(mockGetOrganizationIds).toHaveBeenCalledWith(
        "tfe.example.com",
        "token-123",
      );
      expect(warnSpy).not.toHaveBeenCalled();
      expect(mockInitLib).toHaveBeenCalledWith(
        expect.objectContaining({
          projectInfo: expect.objectContaining({
            OrganizationName: "org",
            WorkspaceName: "workspace",
            TerraformRemoteHostname: "tfe.example.com",
          }),
        }),
      );
    });
  });

  it.each([
    ["--cloud", { local: true, cloud: true }, "--cloud"],
    [
      "--tfe-hostname",
      { local: true, tfeHostname: "tfe.example.com" },
      "--tfe-hostname",
    ],
  ])(
    "rejects --local combined with %s",
    async (_label, options, remoteFlag) => {
      await expect(run(options)).rejects.toMatchObject({
        __type: "Usage",
        message: expect.stringContaining(
          `--local is mutually exclusive with ${remoteFlag}`,
        ),
      });
      expect(mockTerraformLogin).not.toHaveBeenCalled();
      expect(mockInitLib).not.toHaveBeenCalled();
    },
  );

  it("rejects --cloud combined with --tfe-hostname", async () => {
    await expect(
      run({ cloud: true, tfeHostname: "tfe.example.com" }),
    ).rejects.toMatchObject({
      __type: "Usage",
      message: expect.stringContaining(
        "--cloud and --tfe-hostname are mutually exclusive",
      ),
    });
    expect(mockTerraformLogin).not.toHaveBeenCalled();
    expect(mockInitLib).not.toHaveBeenCalled();
  });

  it.each(["", "   "])(
    "rejects blank --tfe-hostname %p",
    async (tfeHostname) => {
      await expect(run({ tfeHostname })).rejects.toMatchObject({
        __type: "Usage",
        message: expect.stringContaining(
          "--tfe-hostname requires a non-empty hostname",
        ),
      });
      expect(mockTerraformLogin).not.toHaveBeenCalled();
      expect(mockInitLib).not.toHaveBeenCalled();
    },
  );
});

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

let mockCiDetect: string | false = false;
jest.mock("@npmcli/ci-detect", () => () => mockCiDetect);

const mockInitLib = jest.fn();
jest.mock("@cdktn/cli-core", () => ({
  ...jest.requireActual("@cdktn/cli-core"),
  init: (...args: unknown[]) => mockInitLib(...args),
  initializErrorReporting: jest.fn().mockResolvedValue(undefined),
}));

import { input, select } from "@inquirer/prompts";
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

  beforeEach(() => {
    mockCiDetect = false;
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

  it("defaults to local state without login and warns", async () => {
    await run();

    expect(mockAskToLogin).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith(localStateWarning);
    expect(mockInitLib).toHaveBeenCalledWith(
      expect.objectContaining({
        projectInfo: expect.objectContaining({
          OrganizationName: "",
          WorkspaceName: "",
          TerraformRemoteHostname: "",
        }),
      }),
    );
  });

  describe("remote opt-in", () => {
    beforeEach(() => {
      mockAskToLogin.mockResolvedValue("token-123");
      mockGetOrganizationIds.mockResolvedValue(["org"]);
      mockIsExistingWorkspaceWithName.mockResolvedValue(false);
      (select as jest.Mock).mockResolvedValue("org");
      (input as jest.Mock).mockResolvedValue("workspace");
    });

    it.each([
      ["--cloud", { cloud: true }, "app.terraform.io"],
      ["--tfe-hostname", { tfeHostname: "tfe.example.com" }, "tfe.example.com"],
    ])("uses %s to opt into remote state", async (_flag, options, hostname) => {
      await run(options);

      expect(mockTerraformLogin).toHaveBeenCalledWith(hostname);
      expect(mockAskToLogin).toHaveBeenCalledWith(true);
      expect(mockGetOrganizationIds).toHaveBeenCalledWith(
        hostname,
        "token-123",
      );
      expect(warnSpy).not.toHaveBeenCalled();
      expect(mockInitLib).toHaveBeenCalledWith(
        expect.objectContaining({
          projectInfo: expect.objectContaining({
            OrganizationName: "org",
            WorkspaceName: "workspace",
            TerraformRemoteHostname: hostname,
          }),
        }),
      );
    });

    it("treats CI as non-interactive when --cloud is used", async () => {
      mockCiDetect = "GitHub Actions";

      await run({ cloud: true, nonInteractive: undefined });

      expect(mockAskToLogin).toHaveBeenCalledWith(true);
    });
  });
});

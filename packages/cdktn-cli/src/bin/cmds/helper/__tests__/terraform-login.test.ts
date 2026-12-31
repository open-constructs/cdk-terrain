// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import { confirm } from "@inquirer/prompts";
import { TerraformLogin } from "../terraform-login";

jest.mock("@inquirer/prompts", () => ({
  confirm: jest.fn(),
  password: jest.fn(),
}));
jest.mock("../terraform-cloud-client", () => ({
  getAccountDetails: jest.fn(),
}));

describe("TerraformLogin", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    (confirm as jest.Mock).mockReset();
    jest.spyOn(fs, "existsSync").mockReturnValue(false);
  });

  it("rejects with a Usage error without prompting when non-interactive and not logged in", async () => {
    const hostname = "tfe.example.com";

    await expect(
      new TerraformLogin(hostname).askToLogin(true),
    ).rejects.toMatchObject({
      __type: "Usage",
      message: expect.stringContaining(
        `use ${hostname} remote state in a non-interactive environment`,
      ),
    });
    expect(confirm).not.toHaveBeenCalled();
  });
});

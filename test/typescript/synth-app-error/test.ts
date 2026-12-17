// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { TestDriver, isCommandError } from "../../test-helper";

describe("full integration test synth", () => {
  let driver: TestDriver;

  beforeAll(async () => {
    driver = new TestDriver(__dirname);
    await driver.setupTypescriptProject();
  });

  test("synth prints error message on failure", async () => {
    try {
      await driver.synth();
      fail("Expected synth to fail but no error was thrown");
    } catch (e) {
      if (!isCommandError(e)) throw e;
      expect(e.code).toBe(1);
      const errorString = String(e.stderr);
      expect(errorString).toContain(
        `cdktn encountered an error while synthesizing`,
      );

      expect(errorString).toContain(
        `npm run --silent compile && node thisFileDoesNotExist.js`,
      );
    }
  });
});

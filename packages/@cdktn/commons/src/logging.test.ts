// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

describe("CDKTF_LOG_LEVEL", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.CDKTF_LOG_LEVEL;
    delete process.env.CDKTF_LOG_FILE_DIRECTORY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  /** Loads the logger afresh, as it reads the environment on import, and returns the levels it prints. */
  async function printedLevels(): Promise<string[]> {
    jest.resetModules();
    // via the package barrel, because util.ts and logging.ts import each other
    const { logger } = await import("./index");
    const printed: string[] = [];
    const write = jest
      .spyOn(process.stdout, "write")
      .mockImplementation((chunk) => {
        printed.push(String(chunk));
        return true;
      });
    try {
      logger.debug("debug-message");
      logger.info("info-message");
      logger.error("error-message");
    } finally {
      write.mockRestore();
    }
    return ["debug", "info", "error"].filter((level) =>
      printed.join("").includes(`${level}-message`),
    );
  }

  it.each([
    ["is unset", undefined, ["info", "error"]],
    ["is debug", "debug", ["debug", "info", "error"]],
    ["is error", "error", ["error"]],
    ["is off", "off", []],
    ["is not a log4js level", "warning", ["info", "error"]],
  ])(
    "prints the expected levels when it %s",
    async (_case, level, expected) => {
      if (level !== undefined) {
        process.env.CDKTF_LOG_LEVEL = level;
      }

      expect(await printedLevels()).toEqual(expected);
    },
  );
});

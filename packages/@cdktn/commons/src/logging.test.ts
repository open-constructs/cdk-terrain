// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";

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

  /** Loads the logger afresh, as it reads the environment on import. */
  async function loadLogger() {
    jest.resetModules();
    // via the package barrel, because util.ts and logging.ts import each other
    return import("./index");
  }

  /** Loads the logger afresh and returns the levels it prints. */
  async function printedLevels(
    before: (logger: typeof import("./index").logger) => void = () => {},
  ): Promise<string[]> {
    const { logger } = await loadLogger();
    before(logger);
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

  it("restores the starting level after setLevel when CDKTF_LOG_LEVEL is not a log4js level", async () => {
    process.env.CDKTF_LOG_LEVEL = "warning";

    expect(
      await printedLevels((logger) => {
        logger.setLevel("ERROR");
        logger.useDefaultLevel();
      }),
    ).toEqual(["info", "error"]);
  });

  it("restores debug when logging to a file", async () => {
    const logDir = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-log-"));
    process.env.CDKTF_LOG_FILE_DIRECTORY = logDir;
    process.env.CDKTF_LOG_LEVEL = "error";
    try {
      const { logger, logFileName } = await loadLogger();
      const log4js = await import("log4js");
      logger.setLevel("ERROR");
      logger.useDefaultLevel();
      logger.debug("debug-message");
      // flushes and closes the log file
      await new Promise((resolve) => log4js.shutdown(resolve));

      expect(fs.readFileSync(path.join(logDir, logFileName), "utf8")).toContain(
        "debug-message",
      );
    } finally {
      fs.removeSync(logDir);
    }
  });
});

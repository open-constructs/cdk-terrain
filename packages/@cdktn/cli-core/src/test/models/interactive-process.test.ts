// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as os from "os";
import { spawnInteractive } from "../../lib/models/interactive-process";

describe("spawnInteractive", () => {
  it("rejects exitCode with the spawn error when the program cannot start", async () => {
    const { exitCode } = spawnInteractive(
      {
        file: "cdktn-test-no-such-binary",
        args: [],
        options: { cwd: os.tmpdir() },
      },
      () => {},
    );

    await expect(exitCode).rejects.toMatchObject({
      code: "ENOENT",
      path: "cdktn-test-no-such-binary",
    });
  });

  it("resolves exitCode with the code of a process that ran", async () => {
    const { exitCode } = spawnInteractive(
      {
        file: process.execPath,
        args: ["-e", "process.exit(3)"],
        options: { cwd: os.tmpdir() },
      },
      () => {},
    );

    await expect(exitCode).resolves.toBe(3);
  });
});

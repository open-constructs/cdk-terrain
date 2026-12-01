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

// A child that started (it has a pid) and then emits `error` before `close`.
// On Windows cross-spawn runs an unresolvable command through cmd.exe and
// turns its exit into exactly this: an ENOENT with syscall "spawn <file>".
describe("spawnInteractive with a child that has a pid", () => {
  function withFakeChild(error: Error, closeCode: number) {
    let spawnInteractiveWithFake: typeof spawnInteractive = spawnInteractive;
    jest.isolateModules(() => {
      jest.doMock("cross-spawn", () => ({
        spawn: () => {
          const { EventEmitter } = jest.requireActual("events");
          const child = Object.assign(new EventEmitter(), {
            pid: 4242,
            stdout: new EventEmitter(),
            stderr: new EventEmitter(),
            kill: () => true,
          });
          setImmediate(() => {
            child.emit("error", error);
            child.emit("close", closeCode);
          });
          return child;
        },
      }));
      spawnInteractiveWithFake = jest.requireActual<
        typeof import("../../lib/models/interactive-process")
      >("../../lib/models/interactive-process").spawnInteractive;
    });
    return spawnInteractiveWithFake(
      { file: "terraform", args: [], options: { cwd: os.tmpdir() } },
      () => {},
    ).exitCode;
  }

  it("rejects with a spawn error, the way cross-spawn reports a missing command on Windows", async () => {
    const notFound = Object.assign(new Error("spawn terraform ENOENT"), {
      code: "ENOENT",
      syscall: "spawn terraform",
      path: "terraform",
    });

    await expect(withFakeChild(notFound, 1)).rejects.toBe(notFound);
  });

  it("leaves the exit code to close for any other error, such as a failed kill", async () => {
    const killFailed = Object.assign(new Error("kill EPERM"), {
      code: "EPERM",
      syscall: "kill",
    });

    await expect(withFakeChild(killFailed, 0)).resolves.toBe(0);
  });
});

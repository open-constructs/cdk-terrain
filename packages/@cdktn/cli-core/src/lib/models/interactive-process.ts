/**
 * Copyright (c) HashiCorp, Inc.
 * SPDX-License-Identifier: MPL-2.0
 */

import { spawn } from "cross-spawn";
import { logger } from "@cdktn/commons";
import os from "os";

export interface InteractiveSpawnConfig {
  file: Parameters<typeof spawn>[0];
  args: Parameters<typeof spawn>[1];
  options: Parameters<typeof spawn>[2] & { cwd: string };
}

export interface InteractiveProcessActions {
  write: (response: string) => void;
  writeLine: (response: string) => void;
  stop: () => void;
}

export interface InteractiveProcess {
  // Resolves with the exit code; rejects with the spawn error (e.g. ENOENT)
  // when the process could not be started
  exitCode: Promise<number>;
  actions: InteractiveProcessActions;
}

/**
 * A wrapper around child_process.spawn that handles the platform specific differences
 * and provide an intuitive API for bidirectional communication with the
 * spawned process.
 */
export function spawnInteractive(
  config: InteractiveSpawnConfig,
  onData: (data: string) => void,
): InteractiveProcess {
  const { args, options } = config;
  const file = config.file;

  // Input and output is processed and modified by the caller.
  options.stdio = "pipe";

  logger.trace(
    `Spawning process with file=${file}, args=${
      Array.isArray(args) ? `[${args.join(", ")}]` : `"${args}"`
    }, options=${JSON.stringify(options)}`,
  );

  const p = spawn(file, args, options);

  const actions: InteractiveProcessActions = {
    write: (response: string) => {
      logger.trace(
        `Sending response to process (file=${file}, args=${
          Array.isArray(args) ? `[${args.join(", ")}]` : `"${args}"`
        }): ${response}`,
      );
      p.stdin?.write(response);
    },
    writeLine: (response: string) => {
      logger.trace(
        `Sending response (with newline) to process (file=${file}, args=${
          Array.isArray(args) ? `[${args.join(", ")}]` : `"${args}"`
        }): ${response}`,
      );
      p.stdin?.write(`${response}${os.EOL}`);
    },
    stop: () => {
      logger.trace(
        `Aborting process (file=${file}, args=${
          Array.isArray(args) ? `[${args.join(", ")}]` : `"${args}"`
        })`,
      );
      p.kill();
    },
  };

  p.stdout?.on("data", (chunk: Buffer) => {
    onData(chunk.toLocaleString());
  });

  p.stderr?.on("data", (chunk: Buffer) => {
    onData(chunk.toLocaleString());
  });

  const exitCode = new Promise<number>((resolve, reject) => {
    // Without a listener a failed spawn is an uncaught exception. Only a spawn
    // failure rejects; a later error, e.g. a failed kill, leaves the exit code
    // to "close". A missing pid is not enough to tell: on Windows cross-spawn
    // runs an unresolvable command through cmd.exe, so it has a pid, and
    // reports it as an ENOENT with syscall "spawn <file>".
    p.on("error", (err: NodeJS.ErrnoException) => {
      if (p.pid === undefined || err.syscall?.startsWith("spawn")) reject(err);
      else logger.debug(`Process (file=${file}) error: ${err}`);
    });
    p.once("close", (code: number) => {
      if (code !== 0) {
        logger.debug(
          `Process (file=${file}, args=${
            Array.isArray(args) ? `[${args.join(", ")}]` : `"${args}"`
          }) exited with code ${code}`,
        );
      }
      resolve(code);
    });
  });

  return { exitCode, actions };
}

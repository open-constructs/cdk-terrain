// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { TemplateServer } from "./template-server";
import { spawn, execSync } from "child_process";
import execa from "execa";
import { spawn as crossSpawn } from "cross-spawn";

import * as os from "os";
import * as path from "path";
import * as fs from "fs";
import * as fse from "fs-extra";
import stripAnsi from "strip-ansi";
import { types } from "util";

// The error a failed command rejects with: TestDriver.exec sets `code`, execSync sets `status`. Output is null when
// the command's stdio was not piped.
export type CommandError = Error & {
  code?: number | string;
  status?: number | null;
  stdout: string | Buffer | null;
  stderr: string | Buffer | null;
};

export function isCommandError(e: unknown): e is CommandError {
  return types.isNativeError(e) && "stdout" in e && "stderr" in e;
}

function execSyncLogErrors(...args: Parameters<typeof execSync>) {
  try {
    return execSync(...args);
  } catch (e) {
    if (isCommandError(e)) {
      console.log(e.stdout?.toString());
      console.error(e.stderr?.toString());
    }
    throw e;
  }
}

// `child.kill()` alone only signals the immediate process. With `shell: true`
// that's the wrapper shell, not the command it runs, so descendants (and
// their stdout/stderr pipes) can survive a timeout and keep Jest hanging.
// Killing the whole tree needs a platform-specific approach: on POSIX we
// make the child its own process group leader (`detached: true`) and signal
// the group via a negative pid; on Windows `taskkill /t` walks the tree for us.
function killProcessTree(child: ReturnType<typeof spawn>) {
  if (!child.pid) return;
  try {
    if (process.platform === "win32") {
      execSync(`taskkill /pid ${child.pid} /t /f`);
    } else {
      process.kill(-child.pid, "SIGKILL");
    }
  } catch {
    // Process (tree) may have already exited between the timeout firing and the kill.
  }
}

// Go module downloads and checksum lookups fail now and then with transient network errors. One retry, because a slow
// failing attempt plus a retry still has to fit in Jest's hook timeout.
async function retryOnce<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.log(
      `Retrying after failure: ${e instanceof Error ? e.message : e}`,
    );
    return await fn();
  }
}

// Healthy Go setup steps take seconds, and two attempts at this timeout fit in Jest's 5 minute hook timeout.
const GO_SETUP_ATTEMPT_TIMEOUT_MS = 2 * 60 * 1000;

export function packageJsonWithDependency(name: string, version?: string) {
  return expect.objectContaining({
    dependencies: expect.objectContaining({
      [name]: version || expect.any(String),
    }),
  });
}

/**
 * Looks up a provider version in a generated `versions.json`. Keys are fully qualified and carry the host of whichever
 * registry the fetching CLI used, so match on the provider part instead of pinning one registry.
 *
 * @param versionsFile parsed contents of a generated `versions.json`
 * @param fqn provider name as `namespace/name`
 */
export function providerVersion(
  versionsFile: Record<string, string>,
  fqn: string,
): string | undefined {
  const matches = Object.entries(versionsFile).filter(
    ([key]) => key.split("/").slice(1).join("/") === fqn,
  );
  // More than one means one entry per registry host for the same provider (#483).
  // Returning either would let a stale version pass silently.
  if (matches.length > 1) {
    throw new Error(
      `versions.json has ${matches.length} entries for ${fqn}: ${matches
        .map(([key, version]) => `${key}=${version}`)
        .join(", ")}`,
    );
  }
  return matches[0]?.[1];
}

export class QueryableStack {
  private readonly stack: Record<string, any>;
  constructor(stackInput: string) {
    this.stack = JSON.parse(stackInput);
  }

  /**
   * Returns the construct with the given ID in the stack, no matter if
   * it's a data source or resource and which type it has
   */
  public byId(id: string): Record<string, any> {
    const constructs = (
      [
        ...Object.values(this.stack.resource || {}),
        ...Object.values(this.stack.data || {}),
      ] as Record<string, any>[]
    ).reduce(
      (carry, item) => ({ ...carry, ...item }),
      {} as Record<string, any>,
    );

    return constructs[id];
  }

  public output(id: string): string {
    return this.stack.output[id].value;
  }

  public toString(removeMetadata = false): string {
    if (removeMetadata) {
      return JSON.stringify({ ...this.stack, ["//"]: undefined }, null, 2);
    }

    return JSON.stringify(this.stack, null, 2);
  }
}

export class TestDriver {
  public env: Record<string, string> & { PATH: string };
  public workingDirectory = process.cwd();

  constructor(
    public rootDir: string,
    addToEnv: Record<string, string> = {},
  ) {
    // Node.js prepends all parent node_modules/.bin directories to the PATH env var
    // which shadows the cdktn CLI we want to test against and set in run-against-dist
    // While the code is the same, we want the CLI to be installed in a temporary directory
    // (handled by run-against-dist) to ensure we don't have broken relative paths in
    // that don't work then the CLI is installed via NPM. One example for such a bug we want
    // to catch with this is: https://github.com/hashicorp/terraform-cdk/issues/3025
    // To achieve this, we prepend the path exported by the run-against-dist script that
    // it installed the cdktn CLI in
    const newPath = `${process.env.TEST_PATH_CDKTN_CLI}:${process.env.PATH}`;
    this.env = Object.assign(
      { CI: 1 },
      process.env,
      { PATH: newPath },
      addToEnv,
    );
  }

  /**
   * Puts a fake `name` executable first on this driver's PATH, or hides the real one when no script is given.
   * Node stays reachable through the same directory, since the real one may live beside the hidden binary.
   */
  shadowBinary = (name: string, script?: string) => {
    const shims = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-shim-"));
    fs.symlinkSync(process.execPath, path.join(shims, "node"));
    if (script) {
      fs.writeFileSync(path.join(shims, name), script, { mode: 0o755 });
    }
    const visible = this.env.PATH.split(path.delimiter).filter(
      (dir) => script || !fs.existsSync(path.join(dir, name)),
    );
    this.env.PATH = [shims, ...visible].join(path.delimiter);
  };

  public async exec(
    command: string,
    args: string[] = [],
    cwd?: string,
    timeoutMs = 4 * 60 * 1000,
  ): Promise<{ stdout: string; stderr: string }> {
    try {
      return await new Promise((resolve, reject) => {
        const stdout: string[] = [],
          stderr: string[] = [];
        const child = spawn(command, args, {
          shell: true,
          stdio: "pipe",
          env: this.env,
          cwd,
          detached: process.platform !== "win32",
        });
        // A stalled command (e.g. a registry that stops responding) otherwise
        // leaves its stdio pipes open forever, which keeps Jest's event loop
        // alive well past the hook/test timeout and burns the CI job's full
        // 1h budget before GitHub kills it instead of failing fast here.
        const timer = setTimeout(() => {
          killProcessTree(child);
          reject(
            new Error(
              `spawned command ${command} with args ${args} timed out after ${timeoutMs}ms`,
            ),
          );
        }, timeoutMs);
        child.stdout.on("data", (data) => {
          stdout.push(data.toString());
        });
        child.stderr.on("data", (data) => {
          stderr.push(data.toString());
        });
        child.on("close", (code) => {
          clearTimeout(timer);
          if (code === 0) {
            resolve({
              stdout: stripAnsi(stdout.join("\n")),
              stderr: stripAnsi(stderr.join("\n")),
            });
          } else {
            const error = new Error(
              `spawned command ${command} with args ${args} failed with exit code ${code}`,
            );
            (error as any).code = code;
            (error as any).stdout = stripAnsi(stdout.join("\n"));
            (error as any).stderr = stripAnsi(stderr.join("\n"));
            reject(error);
          }
        });
      });
    } catch (e) {
      if (isCommandError(e)) {
        if (e.stdout) {
          console.log(e.stdout.toString());
        }
        if (e.stderr) {
          console.error(e.stderr.toString());
        }
      }

      throw e;
    }
  }

  packageJson = () => {
    return JSON.parse(this.readLocalFile("package.json"));
  };

  switchToTempDir = () => {
    const pathName = path.join(os.tmpdir(), "test");
    this.workingDirectory = fs.mkdtempSync(pathName);
    process.chdir(this.workingDirectory);
  };

  copyFolders = (...folderNames) => {
    for (const folderName of folderNames) {
      fse.copySync(path.join(this.rootDir, folderName), folderName);
    }
  };

  copyFiles = (...fileNames) => {
    for (const fileName of fileNames) {
      fse.copySync(path.join(this.rootDir, fileName), fileName);
    }
  };

  copyFile = (source, dest) => {
    fse.copySync(path.join(this.rootDir, source), dest);
  };

  removeFile = (source) => {
    fse.removeSync(path.join(this.rootDir, source));
  };

  addFile = (dest, content) => {
    fse.writeFileSync(dest, content);
  };

  setEnv = (key, value) => {
    this.env[key] = value;
  };

  stackDirectory = (stackName: string) => {
    return path.join(this.workingDirectory, "cdktf.out", "stacks", stackName);
  };

  manifest = () => {
    return fs.readFileSync(
      path.join(this.workingDirectory, "cdktf.out", "manifest.json"),
      "utf8",
    );
  };

  synthesizedStackContentsRaw = (stackName: string) => {
    if (fs.existsSync(path.join(this.stackDirectory(stackName), "cdk.tf"))) {
      return fs.readFileSync(
        path.join(this.stackDirectory(stackName), "cdk.tf"),
        "utf-8",
      );
    }

    return fs.readFileSync(
      path.join(this.stackDirectory(stackName), "cdk.tf.json"),
      "utf-8",
    );
  };

  synthesizedStack = (stackName: string) => {
    if (
      fs.existsSync(path.join(this.stackDirectory(stackName), "metadata.json"))
    ) {
      throw new Error(
        "Stack uses HCL output which is not supported to be queried via a QueriableStack. Use onlyJson to run your test only against JSON output.",
      );
    }

    return new QueryableStack(
      fs.readFileSync(
        path.join(this.stackDirectory(stackName), "cdk.tf.json"),
        "utf-8",
      ),
    );
  };

  init = async (
    template: string,
    additionalOptions = "",
    timeoutMs?: number,
  ) => {
    await this.exec(
      `cdktn init --template ${template} --project-name="typescript-test" --project-description="typescript test app" --local --enable-crash-reporting=false ${additionalOptions}`,
      [],
      undefined,
      timeoutMs,
    );
  };

  get = async () => {
    await this.exec(`cdktn get`);
  };

  synth = async (flags?: string) => {
    return await this.exec(`cdktn synth ${flags ? flags : ""}`);
  };

  list = (flags?: string) => {
    return stripAnsi(
      execSyncLogErrors(`cdktn list ${flags ? flags : ""}`, {
        env: this.env,
      }).toString(),
    );
  };

  diff = (stackName?: string, otherFlags?: string[]) => {
    return stripAnsi(
      execSyncLogErrors(
        `cdktn diff ${stackName ? stackName : ""} ${
          otherFlags?.length ? otherFlags.join(" ") : ""
        }`,
        {
          env: this.env,
        },
      ).toString(),
    );
  };

  deploy = async (
    stackNames?: string[],
    outputsFilePath?: string,
    otherFlags?: string[],
  ) => {
    const result = await execa(
      "cdktn",
      [
        "deploy",
        ...(stackNames || []),
        "--auto-approve",
        ...(outputsFilePath ? [`--outputs-file=${outputsFilePath}`] : []),
        ...(otherFlags || []),
      ],
      { env: { ...process.env, ...this.env } }, // make sure env is up to date
    );
    return stripAnsi(result.stdout);
  };

  output = (
    stackName?: string,
    outputsFilePath?: string,
    includeSensitiveOutputs?: boolean,
  ) => {
    return stripAnsi(
      execSyncLogErrors(
        `cdktn output ${stackName ? stackName : ""} ${
          outputsFilePath ? `--outputs-file=${outputsFilePath}` : ""
        } ${
          includeSensitiveOutputs
            ? `--outputs-file-include-sensitive-outputs=true`
            : ""
        }`,
        { env: this.env },
      ).toString(),
    );
  };

  destroy = (stackNames?: string[]) => {
    return stripAnsi(
      execSyncLogErrors(
        `cdktn destroy ${
          stackNames ? stackNames.join(" ") : ""
        } --auto-approve`,
        {
          env: this.env,
        },
      ).toString(),
    );
  };

  watch = () => {
    const child = crossSpawn("cdktn", ["watch", "--auto-approve"], {
      env: this.env,
      cwd: this.workingDirectory,
    });
    return child;
  };

  /**
   * runs init and validate with the configured CLI in the output directory for the given stack name
   * @param stack the name of the stack to validate
   * @param baseDirectory an optional base directory for the cdktn project
   * @returns the stdout of validate
   */
  async validate(stack: string, baseDirectory?: string) {
    const cwd = path.join(
      baseDirectory || this.workingDirectory,
      "cdktf.out",
      "stacks",
      stack,
    );
    // The image's bare `terraform` is the default version, so honour the CLI the matrix selected.
    const binary = this.env.TERRAFORM_BINARY_NAME || "terraform";
    await this.exec(binary, ["init"], cwd);
    const res = await this.exec(binary, ["validate"], cwd);
    return res.stdout;
  }

  setupTypescriptProject = async (options?: {
    init?: { additionalOptions?: string };
  }) => {
    this.switchToTempDir();
    await this.init("typescript", options?.init?.additionalOptions);
    this.copyFiles("main.ts", "cdktf.json");
    await this.get();
  };

  setupPythonProject = async (options?: {
    init?: { additionalOptions?: string };
  }) => {
    this.switchToTempDir();
    await this.init("python", options?.init?.additionalOptions);
    this.copyFiles("main.py", "cdktf.json");
    await this.get();
  };

  setupCsharpProject = async (options?: {
    init?: { additionalOptions?: string };
  }) => {
    this.switchToTempDir();
    await this.init("csharp", options?.init?.additionalOptions);
    this.copyFiles("Program.cs", "cdktf.json");
    await this.get();
    execSyncLogErrors(
      "dotnet add reference .gen/Providers.Null/Providers.Null.csproj",
      {
        stdio: "inherit",
        env: this.env,
      },
    );
  };

  setupJavaProject = async (options?: {
    init?: { additionalOptions?: string };
  }) => {
    this.switchToTempDir();
    await this.init("java", options?.init?.additionalOptions);
    this.copyFiles("cdktf.json");
    this.copyFile("Main.java", "src/main/java/com/mycompany/app/Main.java");
    await this.get();
  };

  setupGoProject = async (options?: {
    init?: { additionalOptions?: string };
    cb?: (workingDirectory) => void;
  }) => {
    // init runs `go get`; a retry starts again in a fresh directory
    await retryOnce(async () => {
      this.switchToTempDir();
      await this.init(
        "go",
        options?.init?.additionalOptions,
        GO_SETUP_ATTEMPT_TIMEOUT_MS,
      );
    });
    this.copyFiles("cdktf.json");
    this.copyFile("main.go", "main.go");

    await this.get();
    options?.cb?.(this.workingDirectory);

    // automatically retrieves required jsii-runtime module (used in generated providers)
    await retryOnce(() =>
      this.exec("go mod tidy", [], undefined, GO_SETUP_ATTEMPT_TIMEOUT_MS),
    );
  };

  setupRemoteTemplateProject = async (overrideUrl?: string) => {
    const templateServer = new TemplateServer(
      path.resolve(
        __dirname,
        "..",
        "packages/@cdktn/cli-core/templates/typescript",
      ),
    );
    try {
      const url = await templateServer.start();
      this.switchToTempDir();
      await this.init(overrideUrl || url);
      this.copyFiles("cdktf.json");
      await this.get();
    } finally {
      await templateServer.stop();
    }
  };

  createAndActivateVirtualEnv = async () => {
    // Create virtualenv
    await this.exec("python3 -m venv .venv");
    // Activate virtualenv
    await this.exec(". .venv/bin/activate");

    // Manually set environment variables required for virtualenv
    this.setEnv("VIRTUAL_ENV", path.join(this.workingDirectory, ".venv"));
    this.setEnv(
      "PATH",
      `${path.join(this.workingDirectory, ".venv", "bin")}:${process.env.PATH}`,
    );

    // Upgrade pip to avoid wheel-installer assertion bugs on old wheels
    await this.exec("pip install --upgrade pip");
  };

  readLocalFile = (fileName: string): string => {
    return fs.readFileSync(path.join(this.workingDirectory, fileName), "utf8");
  };

  addGradleDependency = async (dependencyString: string) => {
    fs.writeFileSync(
      path.join(this.workingDirectory, "./build.gradle"),
      this.readLocalFile("./build.gradle").replace(
        `dependencies {`,
        `dependencies {\nimplementation "${dependencyString}"\n`,
      ),
    );

    await this.exec(`./gradlew install`);
  };
}

const isWindows = process.platform === "win32";
const isPosix = process.platform !== "win32";
const isHcl =
  process.env.SYNTH_HCL_OUTPUT === "true" ||
  process.env.SYNTH_HCL_OUTPUT === "1";

export const onWindows = isWindows ? it : it.skip;
export const onPosix = isPosix ? it : it.skip;
export const onlyHcl = isHcl ? it : it.skip;
export const onlyJson = !isHcl ? it : it.skip;

/** Asserts both drivers synthesized the same stacks, ignoring where each ran. */
export function expectSameSynth(expected: TestDriver, actual: TestDriver) {
  const stacksOf = (d: TestDriver) =>
    Object.keys(JSON.parse(d.manifest()).stacks);
  const contentsOf = (d: TestDriver, stack: string) =>
    [fs.realpathSync(d.workingDirectory), d.workingDirectory]
      .sort((a, b) => b.length - a.length)
      .reduce(
        (contents, dir) => contents.split(dir).join("<workingDirectory>"),
        d.synthesizedStackContentsRaw(stack),
      );

  const stacks = stacksOf(expected);
  expect(stacks.length).toBeGreaterThan(0);
  expect(stacksOf(actual)).toEqual(stacks);
  for (const stack of stacks) {
    expect(contentsOf(actual, stack)).toEqual(contentsOf(expected, stack));
  }
}

export const onWindowsWithHcl = isWindows && isHcl ? it : it.skip;
export const onPosixWithHcl = isPosix && isHcl ? it : it.skip;

export const onWindowsWithoutHcl = isWindows && !isHcl ? it : it.skip;
export const onPosixWithoutHcl = isPosix && !isHcl ? it : it.skip;

/**
 * replaces all occurences like
 * [2022-08-05T15:51:40.093] [ERROR]
 * with
 * [<TIMESTAMP>] [ERROR]
 * to allow snapshot tests on output that produces errors which are logged with timestamps
 */
export function sanitizeTimestamps(output: string): string {
  return output.replace(
    /\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}\]/gm,
    "[<TIMESTAMP>]",
  );
}

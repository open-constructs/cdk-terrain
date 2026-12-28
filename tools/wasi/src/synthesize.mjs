// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Runs a user app's entry point from the mounted workspace.
//
// `cdktn` and `constructs` are statically linked into this component.
// All other modules load from the workspace `node_modules`.
import { existsSync, readFileSync, statSync } from "node:fs";
import * as cdktn from "cdktn";
import * as cdktnErrors from "cdktn/lib/errors.js";
import * as constructs from "constructs";
import * as nodePath from "node:path";

// `cdktn/lib/errors` is a separate entry because the `cdktn` barrel does not
// re-export it. Construct libraries import it directly.
const CORE_MODULES = {
  cdktn,
  "cdktn/lib/errors": cdktnErrors,
  constructs,
};

// Each shim uses a literal `await import(...)`. Rolldown bundles a dynamic
// import only when its argument is a literal string. A loop variable leaves a
// runtime import that fails with "Bad file descriptor".
//
// The `try` fails on a plain Node host (scripts/test-plan.mjs) because the
// shims import `wasi:*` specifiers. The `catch` falls back to the Node builtin.
//
// `name` is never a literal. A literal `import("node:net")` is bundled and
// fails the build because world.wit declares no matching WASI import.
function importRealNodeBuiltin(name) {
  return import(`node:${name}`);
}

async function loadNodeBuiltinShims() {
  const modules = {};
  try {
    modules.fs = modules["node:fs"] = await import("./shims/fs.mjs");
  } catch {
    modules.fs = modules["node:fs"] = await importRealNodeBuiltin("fs");
  }
  try {
    modules.crypto = modules["node:crypto"] =
      await import("../node_modules/@bytecodealliance/jco-std/dist/wasi/0.2.x/node/24.x.x/crypto.js");
  } catch {
    modules.crypto = modules["node:crypto"] =
      await importRealNodeBuiltin("crypto");
  }
  try {
    modules.os = modules["node:os"] = await import("./shims/os.mjs");
  } catch {
    modules.os = modules["node:os"] = await importRealNodeBuiltin("os");
  }
  try {
    modules.process = modules["node:process"] =
      await import("./shims/process.mjs");
  } catch {
    modules.process = modules["node:process"] =
      await importRealNodeBuiltin("process");
  }
  try {
    modules.child_process = modules["node:child_process"] =
      await import("./shims/child-process.mjs");
  } catch {
    modules.child_process = modules["node:child_process"] =
      await importRealNodeBuiltin("child_process");
  }
  try {
    modules.net = modules["node:net"] = await import("./shims/net.mjs");
  } catch {
    modules.net = modules["node:net"] = await importRealNodeBuiltin("net");
  }
  try {
    modules.url = modules["node:url"] = await import("./shims/url.mjs");
  } catch {
    modules.url = modules["node:url"] = await importRealNodeBuiltin("url");
  }
  return modules;
}

// A bare "." or ".." is a relative specifier. Without this case,
// `findPackageDir` resolves it to an unrelated `node_modules/..` entry.
/** Whether `specifier` is a path, not a package name. */
function isFileSpecifier(specifier) {
  return (
    specifier === "." ||
    specifier === ".." ||
    specifier.startsWith("./") ||
    specifier.startsWith("../") ||
    specifier.startsWith("/")
  );
}

/** Splits a package specifier into package name and subpath. */
function splitPackageSpecifier(specifier) {
  const segments = specifier.split("/");
  const nameSegments = specifier.startsWith("@")
    ? segments.slice(0, 2)
    : segments.slice(0, 1);
  return {
    packageName: nameSegments.join("/"),
    subpath: segments.slice(nameSegments.length).join("/"),
  };
}

// Each `existsSync`/`statSync` call crosses the WASI boundary through the JSPI
// bridge. Without these caches, a large app takes more than 11 minutes to load.
const resolveFileCache = new Map();
const findPackageDirCache = new Map();

/** Resolves a candidate path to a file with the CommonJS resolution rules. */
function resolveFile(candidate) {
  const cached = resolveFileCache.get(candidate);
  if (cached !== undefined) {
    return cached === null ? undefined : cached;
  }
  const resolved = resolveFileUncached(candidate);
  resolveFileCache.set(candidate, resolved === undefined ? null : resolved);
  return resolved;
}

// Relative specifiers are concatenated as raw strings. Normalizing here keeps
// resolved paths canonical. Otherwise paths grow with each hop and miss the
// caches.
function resolveFileUncached(rawCandidate) {
  const candidate = nodePath.normalize(rawCandidate);
  for (const suffix of ["", ".js", ".cjs", ".mjs", ".json"]) {
    const path = `${candidate}${suffix}`;
    if (existsSync(path) && statSync(path).isFile()) {
      return path;
    }
  }
  if (existsSync(candidate) && statSync(candidate).isDirectory()) {
    const packageJsonPath = `${candidate}/package.json`;
    if (existsSync(packageJsonPath)) {
      const main = JSON.parse(readFileSync(packageJsonPath, "utf8")).main;
      const resolved = resolveFile(
        `${candidate}/${typeof main === "string" ? main : "index.js"}`,
      );
      if (resolved !== undefined) {
        return resolved;
      }
    }
    return resolveFile(`${candidate}/index`);
  }
  return undefined;
}

/** Finds the nearest `node_modules/<packageName>` above `fromDir`. */
function findPackageDir(packageName, fromDir) {
  const key = `${packageName}\0${fromDir}`;
  const cached = findPackageDirCache.get(key);
  if (cached !== undefined) {
    return cached === null ? undefined : cached;
  }
  const resolved = findPackageDirUncached(packageName, fromDir);
  findPackageDirCache.set(key, resolved === undefined ? null : resolved);
  return resolved;
}

function findPackageDirUncached(packageName, fromDir) {
  for (let dir = fromDir; ;) {
    const candidate = `${dir}/node_modules/${packageName}`;
    if (existsSync(candidate)) {
      return candidate;
    }
    const parent = nodePath.dirname(dir);
    if (parent === dir) {
      return undefined;
    }
    dir = parent;
  }
}

/** Provides a minimal CommonJS `require` that loads one file at a time. */
function createModuleSystem(nodeBuiltins) {
  const moduleCache = new Map();

  function requireFrom(fromDir) {
    return function requireFn(specifier) {
      if (CORE_MODULES[specifier] !== undefined) {
        return CORE_MODULES[specifier];
      }
      if (nodeBuiltins[specifier] !== undefined) {
        return nodeBuiltins[specifier];
      }
      if (specifier === "path" || specifier === "node:path") {
        return nodePath;
      }

      const resolved = isFileSpecifier(specifier)
        ? resolveFile(`${fromDir}/${specifier}`)
        : (() => {
            const { packageName, subpath } = splitPackageSpecifier(specifier);
            const packageDir = findPackageDir(packageName, fromDir);
            if (packageDir === undefined) {
              return undefined;
            }
            return resolveFile(
              subpath ? `${packageDir}/${subpath}` : packageDir,
            );
          })();
      if (resolved === undefined) {
        throw new Error(
          `synthesize: cannot find module "${specifier}" (required from "${fromDir}")`,
        );
      }
      return loadModule(resolved);
    };
  }

  function loadModule(absolutePath) {
    const cached = moduleCache.get(absolutePath);
    if (cached !== undefined) {
      return cached.exports;
    }
    const module = { exports: {} };
    // Cache before running to support circular requires.
    moduleCache.set(absolutePath, module);

    if (absolutePath.endsWith(".json")) {
      module.exports = JSON.parse(readFileSync(absolutePath, "utf8"));
      return module.exports;
    }

    const source = readFileSync(absolutePath, "utf8");
    const dirname = nodePath.dirname(absolutePath);
    const fn = new Function(
      "module",
      "exports",
      "require",
      "__dirname",
      "__filename",
      source,
    );
    fn(module, module.exports, requireFrom(dirname), dirname, absolutePath);
    return module.exports;
  }

  return { loadModule };
}

const DEFAULT_WORKSPACE_DIR = "/workspace";
const DEFAULT_OUTDIR = "cdktf.out";

/**
 * Finds the compiled `.js` entry point named by the `app` field of `cdktf.json`.
 */
function findEntry(workspaceDir) {
  const config = JSON.parse(readFileSync(`${workspaceDir}/cdktf.json`, "utf8"));
  const match = /(\S+\.tsx?)\b/.exec(config.app ?? "");
  if (match === null) {
    throw new Error(
      `cdktf.json's "app" field doesn't name a .ts/.tsx entry point: ${JSON.stringify(config.app)}`,
    );
  }
  return `${workspaceDir}/${match[1].replace(/\.tsx?$/, ".js")}`;
}

/**
 * Runs the app entry point and returns a synthesis summary.
 */
export async function synthesize({
  workspaceDir = DEFAULT_WORKSPACE_DIR,
  outdir = DEFAULT_OUTDIR,
} = {}) {
  const nodeBuiltins = await loadNodeBuiltinShims();
  // The `cdktn` `App` writes to a relative path. A bare `process` reference is
  // required: the build injects the process shim for it.
  process.chdir(workspaceDir);
  // App code is not bundled, so it needs a global `process`. `??=` keeps the
  // real `process` on a plain Node host.
  globalThis.process ??= nodeBuiltins.process?.default ?? nodeBuiltins.process;

  const entryPath = findEntry(workspaceDir);
  const { loadModule } = createModuleSystem(nodeBuiltins);
  loadModule(entryPath);

  const manifest = readManifest(workspaceDir, outdir);
  const stackIds = Object.keys(manifest.stacks);
  return `Synthesized ${stackIds.length} stack(s): ${stackIds.join(", ")}`;
}

/**
 * Reads `manifest.json` from the synthesized output.
 */
export function readManifest(
  workspaceDir = DEFAULT_WORKSPACE_DIR,
  outdir = DEFAULT_OUTDIR,
) {
  return JSON.parse(
    readFileSync(`${workspaceDir}/${outdir}/manifest.json`, "utf8"),
  );
}

/**
 * Returns the working directory of the only synthesized stack.
 *
 * `deploy`, `diff`, and `destroy` have no stack selector, so any other stack
 * count is an error.
 */
export function singleStackWorkingDirectory(
  workspaceDir = DEFAULT_WORKSPACE_DIR,
  outdir = DEFAULT_OUTDIR,
) {
  const manifest = readManifest(workspaceDir, outdir);
  const stackIds = Object.keys(manifest.stacks);
  if (stackIds.length !== 1) {
    throw new Error(
      `deploy/diff/destroy need exactly one synthesized stack, found ${stackIds.length}${stackIds.length ? `: ${stackIds.join(", ")}` : ""}.`,
    );
  }
  const [stackId] = stackIds;
  return `${workspaceDir}/${outdir}/${manifest.stacks[stackId].workingDirectory}`;
}

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Executes a real user app's own entry point directly from the mounted
// workspace - no host-side bundling step at all. `synthesize()` reads
// `cdktf.json` to find the entry (the user's own `bin/*.ts`, already
// compiled to `.js` by the wasip1 `tsc` component before this is called),
// then `require()`s it through a small CommonJS-style module system
// (`createModuleSystem` below) that resolves and loads each file
// individually, straight off the real `wasi:filesystem` mount - the same
// way a real `node` process would, just backed by WASI instead of a
// real OS. `cdktn`/`constructs` are this component's own statically-
// linked copies (`CORE_MODULES`); everything else (`terraconstructs`,
// `@cdktn/provider-aws`, ...) is read from the workspace's own real
// `node_modules`, exactly as installed - there is no fixed demo stack
// here, and no bundle string: see fixtures/demo-app/ for what this
// component's own tests use as "a real app".
//
// Loading one real file at a time instead of a single pre-bundled string
// fixes two problems a host-side bundler used to need workarounds for:
// `__dirname`/`__filename` are correct per file (each module gets its
// own, from its own real resolved path), and a package whose own barrel
// `require()`s thousands of sibling files (`@cdktn/provider-aws`'s
// `lib/index.js`) no longer needs flattening into one enormous string
// StarlingMonkey's engine OOMs on - real `require()` semantics mean a
// name that's `require()`d loads (and caches) only that one file.
//
// The entry's own call to `app.synth()` writes real `fs` (via
// `shims/fs.mjs`) for `cdktf.out/stacks/<id>/cdk.tf.json` and any Lambda
// asset staging/zipping. `deploy`/`diff`/`destroy` (src/deploy.mjs et al.)
// then need to know where that landed - `readManifest`/
// `singleStackWorkingDirectory` below read `cdktf.out/manifest.json` back
// for that, the same file a real `cdktn-cli` run reads to find each
// stack's own working directory.
import { existsSync, readFileSync, statSync } from "node:fs";
import * as cdktn from "cdktn";
import * as cdktnErrors from "cdktn/lib/errors.js";
import * as constructs from "constructs";
import * as nodePath from "node:path";

// The full namespace, not a curated `{ App }`-style subset: a real app's
// own code (or a construct library it depends on) can reach for any of
// `cdktn`'s base classes (`TerraformResource`, `TerraformProvider`,
// `Token`, ...), not just `App`. `cdktn` itself isn't the kind of
// eagerly-`require()`-everything barrel `@cdktn/provider-aws` is (see
// the README's "no fixed demo stack" history) - importing its full
// namespace here doesn't reintroduce that problem, since it's a few
// dozen small modules, not thousands.
//
// `cdktn/lib/errors` is a second, separate entry because `cdktn`'s own
// main barrel doesn't re-export it - construct libraries built on top of
// `cdktn` (e.g. `terraconstructs`'s `private/unique-resource-name.js`)
// reach into it directly for its error-factory functions
// (`noAppFound`/`assetExpectsDirectory`/etc.), bypassing the barrel
// entirely. Extend this the same way if another such deep import shows
// up - grep the real app's own dependencies for `require("cdktn/`.
const CORE_MODULES = {
  cdktn,
  "cdktn/lib/errors": cdktnErrors,
  constructs,
};

// A real app's own code isn't processed by componentize-js's own
// build-time node-builtin rewriting (that only covers *statically*
// imported code, like the CORE_MODULES above) - so unlike those, it
// needs a `require("fs")`/`require("crypto")`/etc to resolve to these
// same shims by hand. Each import below is its own
// `await import("literal/path")` call, not a loop over a variable pulled
// from an object - confirmed directly, Rolldown only connects a dynamic
// `import()` call site to a module it already bundled when that call
// site's own argument is a literal string; a loop variable (even one that
// can only ever hold a handful of literal values) leaves the call site as
// a genuine *runtime* dynamic import, which crashes with "Bad file
// descriptor" the moment anything actually calls it - there's no real
// filesystem behind an arbitrary path inside the componentized guest.
// Each import is still wrapped in its own try/catch (not a top-level
// `import` of each `./shims/*.mjs` module): those modules themselves
// import real `wasi:*` specifiers (e.g. `shims/fs.mjs`'s
// `wasi:filesystem/preopens@0.2.12`) that only resolve inside the actual
// componentized guest - a plain Node host (see scripts/test-plan.mjs)
// can't load this file at all otherwise, even for an app that never ends
// up calling `require("fs")`.
// Each shim import below only resolves inside the actual componentized
// guest (see the comment above) - a plain Node host running this same
// file (scripts/test-plan.mjs, or a one-off debug script) has no WASI
// mounts to back `shims/fs.mjs`'s own `wasi:filesystem/preopens`
// import, so the `try` fails and falls through to real Node's own
// builtin instead. That fallback isn't just a debugging nicety: a real
// app's own code might `require("fs")`/`require("crypto")`/etc
// directly, and without it, the plain-Node path (meant to be a faster,
// real-stack-trace-bearing stand-in for the componentized guest while
// developing against the same real `node_modules`) would throw
// "cannot find module" for any app that does.
// A plain Node host's own real builtin, for the `catch` fallback below -
// `name` is never a literal at any of this function's own call sites
// (each passes the same local `builtinName` parameter through), on
// purpose: Rolldown only recognizes (and, via `nodeBuiltinPlugin`,
// rewrites) a dynamic `import()` whose own argument is a literal
// string (see the comment above on each shim's own literal import) -
// a real `import("node:net")`/`import("node:url")` literal here would
// get statically caught the same way, and since world.wit declares no
// `wasi:sockets`/etc import for either (there's no real network in
// this sandbox to back one), `scripts/build.mjs`'s own
// `onWitRequirement` safety net would fail the *build* outright over
// code this `catch` only ever reaches on a plain Node host, never
// inside the actual componentized guest (there, the corresponding
// `try` above always succeeds). Confirmed directly: a literal
// `import("node:net")` here does fail the build this way.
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
    // jco-std's own `node:crypto` (createHash/createHmac/hash are plain
    // JS, no WASI import needed) rather than a hand-rolled shim.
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

// A bare "." or ".." (no trailing slash - `require("..")`, common for a
// file one directory level in from a barrel to reach back into the
// barrel's own re-exports) is just as much a relative specifier as
// "./" or "../" are, and missing that case here used to send it down
// `findPackageDir`'s package-name lookup instead: it'd walk upward
// looking for a real `node_modules/..` directory, which - thanks to
// `existsSync` resolving the trailing ".." lexically - "exists" the
// moment it reaches any `node_modules` at all (even a dependency's own
// nested one), silently resolving to that unrelated package's own
// entry point instead of throwing. Confirmed directly: this is why a
// real app's own `require("..")` (`terraconstructs`'s own
// `aws/storage/table.js`, reaching back for `aws/index.js`'s
// `AwsConstructBase`) was resolving to the *top-level*
// `terraconstructs` package entry instead.
/** Whether `specifier` names a file directly (by position), rather than a package to look up in `node_modules`. */
function isFileSpecifier(specifier) {
  return (
    specifier === "." ||
    specifier === ".." ||
    specifier.startsWith("./") ||
    specifier.startsWith("../") ||
    specifier.startsWith("/")
  );
}

/** `foo` -> `{ packageName: "foo", subpath: "" }`; `@scope/foo/lib/bar` -> `{ packageName: "@scope/foo", subpath: "lib/bar" }`. */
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

// Each `existsSync`/`statSync` call below crosses the real WASI
// boundary - under the componentized guest that's a synchronous round
// trip through jco's JSPI bridge, not a cheap syscall. A real app's own
// barrels (`terraconstructs`'s `compute`/`storage`, `@cdktn/
// provider-aws` pre-lazy-barrel-fix) `require()` the same handful of
// specifiers from many different files, and `resolveFile`/
// `findPackageDir` used to redo every one of those WASI round trips on
// every single call - confirmed directly: the real terraconstructs app
// took 11+ minutes with this uncached, versus single-digit seconds
// after adding these two caches. Keyed on the exact string(s) passed
// in, as a plain module-level `Map` rather than one scoped to a single
// `createModuleSystem` call - nothing here depends on which app is
// running, so a second `synthesize()` in the same component instance
// (there isn't one today) would get to reuse the same answers too.
const resolveFileCache = new Map();
const findPackageDirCache = new Map();

/** `candidate` itself, or the first of `candidate.js`/`.cjs`/`.mjs`/`.json`/`/index.js` that's a real file - Node's own non-ESM resolution algorithm, trimmed to what this component's own dependencies actually use (no `.node`, no `exports` map; every package reachable here is a plain CJS tree with a `main` or `index.js`). */
function resolveFile(candidate) {
  const cached = resolveFileCache.get(candidate);
  if (cached !== undefined) {
    return cached === null ? undefined : cached;
  }
  const resolved = resolveFileUncached(candidate);
  resolveFileCache.set(candidate, resolved === undefined ? null : resolved);
  return resolved;
}

// A relative specifier (`"./../iam"`, `"."`, ...) is concatenated onto
// `fromDir` as a raw string, so an unnormalized candidate is the norm,
// not the exception - and since the *resolved* path becomes the next
// file's own `fromDir` (via `loadModule`'s `dirname`), leaving it
// unnormalized compounds across every further relative require from
// that file, each hop appending (never collapsing) another `./`/`../`
// segment. Confirmed directly: left unfixed, this grows one real
// module's own resolved path into a path hundreds of segments long
// after enough hops through a real app's require graph, and since
// `moduleCache`/the caches above key on the exact string, every one of
// those ever-longer "spellings" of the *same* real file is a fresh
// cache miss and a fresh round of real WASI calls - this is why the
// real terraconstructs app took 20+ minutes even after adding the
// resolution-path caches above. Normalizing here, the one place every
// resolved path is produced, keeps every later `fromDir` canonical.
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

/** The nearest `node_modules/<packageName>` found by walking upward from `fromDir` - the same directory real Node's own package resolution would find. */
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

/**
 * A minimal CommonJS loader: `require(specifier)` resolves and runs one
 * real file at a time (caching the result, so a package `require()`d
 * from two different files only ever runs once) - `cdktn`/`constructs`
 * and the Node builtins resolve exactly as `createRequire` always did;
 * anything else is a real path read off `fromDir`'s own `node_modules`
 * tree via `resolveFile`/`findPackageDir`.
 */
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
        // jco's structural node:path polyfill (see world.wit's comment on
        // the environment import) - string-only operations work fine
        // without a real cwd.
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
    // Cached before running: a module whose own code (directly or
    // transitively) `require()`s itself again gets this same, still-
    // filling-in `exports` object back, matching real Node's own
    // circular-require contract.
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
 * A real app names its entry point via `cdktf.json`'s `app` field,
 * conventionally `npx ts-node --prefer-ts-exts bin/<name>.ts` - only the
 * `.ts`/`.tsx` path itself matters here, since the host already compiled
 * it to `.js` (the wasip1 `tsc` component, bare invocation, picking up
 * the app's own `tsconfig.json`) before calling `synthesize()` at all.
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
 * Runs a real app's own entry point, returning where it ended up (see
 * `readManifest`/`singleStackWorkingDirectory`).
 */
export async function synthesize({
  workspaceDir = DEFAULT_WORKSPACE_DIR,
  outdir = DEFAULT_OUTDIR,
} = {}) {
  const nodeBuiltins = await loadNodeBuiltinShims();
  // `cdktn`'s `App` constructor writes to the bare relative string
  // "cdktf.out" (or `CDKTF_OUTDIR`) via `fs.existsSync`/`fs.mkdirSync` - it
  // expects that to resolve against "wherever the app runs from", exactly
  // like Node's real `process.cwd()`-relative `fs` semantics. A bare
  // `process.chdir` reference, not `nodeBuiltins.process.chdir`: inside
  // the componentized guest, `scripts/build.mjs`'s rolldown `inject`
  // config rewrites every bare `process` reference reached by its static
  // bundle - which this file is, via src/cdktn-entry.mjs - to
  // `shims/process.mjs`, the same one `shims/fs.mjs`'s own `normalize()`
  // reads back; in plain Node (scripts/test-plan.mjs) it's just the real
  // `process.chdir`, which is exactly what a real, unshimmed `cdktn` App
  // (via real `node:fs`) needs instead.
  process.chdir(workspaceDir);
  // A real app's own code, unlike this file, never goes through
  // Rolldown's `inject` config - every one of its files is read and run
  // at call time, never seen by the build-time bundler - so a bare
  // `process` reference inside it (e.g. `terraconstructs`' own
  // `process.env`/`process.platform` checks, used the ordinary Node way
  // without a `require("process")` of their own) has nothing to resolve
  // against unless something sets it as a real global first. `??=`, not
  // a plain assignment: in plain Node (scripts/test-plan.mjs)
  // `globalThis.process` is already the real one, and overwriting it
  // here would make the real `process.chdir` call just above (and
  // anything else in this same Node process) start going through the
  // shim's merely-tracked, not-really-`chdir`'d cwd.
  globalThis.process ??= nodeBuiltins.process?.default ?? nodeBuiltins.process;

  const entryPath = findEntry(workspaceDir);
  const { loadModule } = createModuleSystem(nodeBuiltins);
  loadModule(entryPath);

  const manifest = readManifest(workspaceDir, outdir);
  const stackIds = Object.keys(manifest.stacks);
  return `Synthesized ${stackIds.length} stack(s): ${stackIds.join(", ")}`;
}

/**
 * Reads back `manifest.json` (`Manifest.writeToFile()`, written by the
 * entry's own `app.synth()` call) - the same file a real `cdktn-cli` run
 * reads to find each stack's own synthesized working directory. Uses
 * plain `node:fs`, not `./shims/fs.mjs`: componentize-js's build-time
 * node-builtin rewriting (see scripts/build.mjs's `nodeBuiltinPlugin`)
 * covers this file's own statically-imported `node:fs` the same as any
 * other file reachable from src/cdktn-entry.mjs, swapping in the real
 * shim inside the componentized guest while leaving it as plain Node's
 * own `fs` for a host running this file directly (see
 * scripts/test-plan.mjs).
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
 * `deploy`/`diff`/`destroy` each run the imported `terraform-executor`
 * against exactly one stack's working directory - there's no stack
 * selector (see world.wit's own comment, and the README's Scope
 * section), so an app that synthesizes anything other than one stack is
 * a clear, named error rather than silently picking one.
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

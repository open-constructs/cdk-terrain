// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transpile } from "@bytecodealliance/jco";
import { _setCwd } from "@bytecodealliance/preview2-shim/cli";
import { _setPreopens } from "@bytecodealliance/preview2-shim/filesystem";

const componentPath = fileURLToPath(
  new URL("../dist/cdktn.wasm", import.meta.url),
);
const transpiledDir = fileURLToPath(
  new URL("../dist/transpiled/", import.meta.url),
);
const executorImportPath = fileURLToPath(
  new URL("./terraform-executor-import.mjs", import.meta.url),
);

// `wasmtime run --invoke` has no way to wire a host-defined function to
// this component's one non-WASI import (`local:cdktn/terraform-executor`,
// see world.wit) - only a custom host can. `jco transpile` turns the
// component into a plain JS module (+ core Wasm alongside it) that runs
// directly under plain Node: standard `wasi:*` imports resolve to
// `@bytecodealliance/preview2-shim` automatically, and `map` below points
// our one custom import at scripts/terraform-executor-import.mjs instead.
let loadPromise;
function loadComponent() {
  loadPromise ??= (async () => {
    const component = await readFile(componentPath);
    const { files } = await transpile(component, {
      name: "cdktn",
      map: { "local:cdktn/terraform-executor": executorImportPath },
    });
    await mkdir(transpiledDir, { recursive: true });
    for (const [filename, contents] of Object.entries(files)) {
      const outPath = `${transpiledDir}/${filename}`;
      await mkdir(dirname(outPath), { recursive: true });
      await writeFile(outPath, contents);
    }
    return import(pathToFileURL(`${transpiledDir}/cdktn.js`));
  })();
  return loadPromise;
}

/**
 * Loads the componentized `dist/cdktn.wasm`, with `hostDir` mounted as the
 * component's `/workspace` preopen (same as `wasmtime run --dir
 * <hostDir>::/workspace` would) and `local:cdktn/terraform-executor`
 * wired to a real `terraform`/`tofu` subprocess rooted at that same
 * `hostDir` (see scripts/terraform-executor-import.mjs). Returns the
 * component's exports directly (`synthesize`, `deploy`, `listStacks`,
 * ...) - there's no separate instantiation step to call in this
 * transpile mode.
 */
export async function instantiateComponent({
  hostDir,
  terraformBinary,
  extraPreopens,
} = {}) {
  const root = await loadComponent();
  // `extraPreopens` lets a caller mount something else *inside*
  // `/workspace` from a real directory elsewhere on the host, without a
  // symlink: WASI's own sandboxing refuses to follow a symlink that
  // escapes its preopened root, confirmed directly (a `node_modules`
  // symlinked from `hostDir` into this package's own, real
  // `node_modules` resolved fine under plain Node - see
  // scripts/test-plan.mjs - but came back "cannot find module" under
  // the real componentized guest). A second, independent preopen at the
  // same guest path has no such restriction.
  _setPreopens({ "/workspace": hostDir, ...extraPreopens });
  // `wasi:cli/environment`'s `initialCwd()` defaults to this host process's
  // own real cwd (wherever the test happened to be launched from) unless
  // told otherwise - confirmed directly: without this, a real app's own
  // `Code.fromAsset("lambda")` resolved against *that*, not `/workspace`,
  // since jco's `node:path` polyfill's `path.resolve()` cwd fallback reads
  // this same value (see world.wit's comment on `wasi:cli/environment`).
  _setCwd("/workspace");
  process.env.CDKTN_WASI_HOST_DIR = hostDir;
  if (terraformBinary) {
    process.env.TERRAFORM_BINARY_NAME = terraformBinary;
  }
  return root;
}

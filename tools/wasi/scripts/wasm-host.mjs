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

// `jco transpile` turns the component into a JS module that runs on Node.
// `map` points the custom `local:cdktn/terraform-executor` import at
// scripts/terraform-executor-import.mjs.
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
 * Loads dist/cdktn.wasm with `hostDir` mounted as `/workspace`.
 *
 * Returns the component exports.
 */
export async function instantiateComponent({
  hostDir,
  terraformBinary,
  extraPreopens,
} = {}) {
  const root = await loadComponent();
  // `extraPreopens` mounts host directories inside `/workspace`. WASI refuses
  // to follow a symlink that leaves its preopened root.
  _setPreopens({ "/workspace": hostDir, ...extraPreopens });
  // `initialCwd()` defaults to the host cwd, and the `node:path` polyfill reads it.
  _setCwd("/workspace");
  process.env.CDKTN_WASI_HOST_DIR = hostDir;
  if (terraformBinary) {
    process.env.TERRAFORM_BINARY_NAME = terraformBinary;
  }
  return root;
}

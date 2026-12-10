// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { componentize } from "@bytecodealliance/componentize-js";

// Builds the fake `terraform-executor` scripts/test-wasmtime-compose.mjs
// composes into dist/cdktn.wasm (via `wasm-tools compose`) in place of
// scripts/terraform-executor-host.mjs's real one. Plain `componentize()`
// is enough here, unlike scripts/build.mjs's own bundling/node-builtin
// setup - src/terraform-executor-virtual.mjs has no imports of its own
// (no `fs`, no `child_process`, nothing WASI-backed) to rewrite.
export const virtualExecutorComponentPath = fileURLToPath(
  new URL("../dist/terraform-executor-virtual.wasm", import.meta.url),
);

export async function buildVirtualTerraformExecutor() {
  const sourcePath = fileURLToPath(
    new URL("../src/terraform-executor-virtual.mjs", import.meta.url),
  );
  const witPath = fileURLToPath(
    new URL("../wit/terraform-executor-virtual/", import.meta.url),
  );

  await mkdir(new URL("../dist/", import.meta.url), { recursive: true });

  const { component } = await componentize({
    sourcePath,
    witPath,
    worldName: "terraform-executor-virtual",
  });

  await writeFile(virtualExecutorComponentPath, component);
  return virtualExecutorComponentPath;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const componentPath = await buildVirtualTerraformExecutor();
  console.log(
    `Created virtualized terraform-executor component: ${componentPath}`,
  );
}

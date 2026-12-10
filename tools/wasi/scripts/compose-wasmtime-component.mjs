// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Links dist/cdktn.wasm's one non-WASI import
// (`local:cdktn/terraform-executor`, see ../wit/cdktn/world.wit) against
// dist/terraform-executor-virtual.wasm's matching export, producing a
// single standalone component with no import left for `wasmtime run`
// itself to satisfy beyond the standard `wasi:*` ones it already
// provides natively - see scripts/test-wasmtime-compose.mjs, the one
// place this runs. `wasm-tools compose`, not `jco transpile` +
// scripts/wasm-host.mjs's custom Node host: this is the real WIT
// "composition" story, usable by any component-model runtime, not just
// a JS one.
export const composedComponentPath = fileURLToPath(
  new URL("../dist/cdktn-virtual.wasm", import.meta.url),
);

export function composeWithVirtualExecutor({
  rootComponentPath = fileURLToPath(
    new URL("../dist/cdktn.wasm", import.meta.url),
  ),
  executorComponentPath = fileURLToPath(
    new URL("../dist/terraform-executor-virtual.wasm", import.meta.url),
  ),
  outputPath = composedComponentPath,
} = {}) {
  try {
    execFileSync(
      "wasm-tools",
      [
        "compose",
        rootComponentPath,
        "-d",
        executorComponentPath,
        "-o",
        outputPath,
      ],
      {
        stdio: "pipe",
      },
    );
  } catch (error) {
    throw new Error(
      error.stderr?.toString() || error.stdout?.toString() || error.message,
      { cause: error },
    );
  }
  return outputPath;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const outputPath = composeWithVirtualExecutor();
  console.log(
    `Composed a standalone component (no local:cdktn/terraform-executor import left): ${outputPath}`,
  );
}

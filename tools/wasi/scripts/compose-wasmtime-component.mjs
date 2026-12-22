// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Links the `local:cdktn/terraform-executor` import of dist/cdktn.wasm to the
// virtual executor component. The result runs under `wasmtime run`.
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

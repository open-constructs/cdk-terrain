// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildVirtualTerraformExecutor } from "./build-virtual-terraform-executor.mjs";
import { composeWithVirtualExecutor } from "./compose-wasmtime-component.mjs";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";

// Runs `wasm-tools compose` and `wasmtime run --invoke`. `wasmtime run` cannot
// wire a custom import, so the executor import is composed away with the
// canned responses from src/terraform-executor-virtual.mjs.
//
// Requires `wasm-tools` and `wasmtime` on PATH and a built dist/cdktn.wasm.
/** Decodes a wave-encoded `ok("...")` or `err("...")` result. */
function decodeWaveResult(stdout) {
  const match = /^(ok|err)\("((?:\\.|[^"\\])*)"\)\s*$/s.exec(stdout);
  if (match === null) {
    throw new Error(`Unexpected wasmtime --invoke output: ${stdout}`);
  }
  const [, tag, body] = match;
  // Wave escapes match JSON for the sequences that this output uses.
  return { tag, value: JSON.parse(`"${body}"`) };
}

function invokeComposedComponent(
  componentPath,
  exportName,
  { hostDir, extraPreopens },
) {
  const dirArgs = [
    `${hostDir}::/workspace`,
    ...Object.entries(extraPreopens).map(
      ([guestPath, hostPath]) => `${hostPath}::${guestPath}`,
    ),
  ].flatMap((mapping) => ["--dir", mapping]);
  const stdout = execFileSync(
    "wasmtime",
    [
      "run",
      // The build imports `wasi:http` structurally. `wasmtime` disables it by default.
      "-S",
      "http=y",
      // Matches `_setCwd("/workspace")` in scripts/wasm-host.mjs.
      "-S",
      "cwd=/workspace",
      ...dirArgs,
      "--invoke",
      `${exportName}()`,
      componentPath,
    ],
    { encoding: "utf8" },
  );
  return decodeWaveResult(stdout);
}

await buildVirtualTerraformExecutor();
const composedComponentPath = composeWithVirtualExecutor();

// Fail early if composition left the terraform-executor import unsatisfied.
const composedWit = execFileSync(
  "wasm-tools",
  ["component", "wit", composedComponentPath],
  { encoding: "utf8" },
);
assert.ok(
  !composedWit.includes("local:cdktn/terraform-executor"),
  "expected composition to fully satisfy the terraform-executor import",
);

const hostDir = await mkdtemp(join(tmpdir(), "cdktn-wasmtime-compose-"));
try {
  const extraPreopens = await prepareFixtureWorkspace(hostDir);
  const { tag, value } = invokeComposedComponent(
    composedComponentPath,
    "diff",
    { hostDir, extraPreopens },
  );
  console.log(value);
  assert.equal(tag, "ok");
  // Exact match: the canned output belongs to this project.
  assert.equal(
    value,
    "Initializing the backend...\n\n" +
      "Terraform has been successfully initialized! (virtualized terraform-executor, cwd=/workspace/cdktf.out/stacks/WasiDemoStack)\n\n" +
      "Terraform will perform the following actions:\n\n" +
      '  # null_resource.DemoResourceA will be created\n  + resource "null_resource" "DemoResourceA" {\n      + triggers = {\n          + "purpose" = "wasi-demo"\n        }\n    }\n\n' +
      '  # null_resource.DemoResourceB will be created\n  + resource "null_resource" "DemoResourceB" {\n      + triggers = (known after apply)\n    }\n\n' +
      "Plan: 2 to add, 0 to change, 0 to destroy. (virtualized, cwd=/workspace/cdktf.out/stacks/WasiDemoStack)\n",
  );
} finally {
  await rm(hostDir, { recursive: true, force: true });
}

console.log(
  "OK: `wasm-tools compose` + `wasmtime run --invoke` ran diff() against a real app, through a virtualized terraform-executor.",
);

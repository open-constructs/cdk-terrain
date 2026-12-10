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

// Exercises the real `wasm-tools compose` + `wasmtime run` path, not
// scripts/wasm-host.mjs's `jco transpile` + Node one: `wasmtime run
// --invoke` has no way to wire a host function to a non-WASI import
// itself (see world.wit's own comment, and the README's
// "terraform-executor import" section), so the only way to run
// dist/cdktn.wasm under plain `wasmtime` at all is to first *compose*
// away its one `local:cdktn/terraform-executor` import entirely -
// `scripts/compose-wasmtime-component.mjs` plugs in
// src/terraform-executor-virtual.mjs's canned responses for that,
// rather than a real `terraform`/`tofu` subprocess (`wasmtime run`'s
// own sandboxed component has no `child_process` to spawn one with
// anyway - this is a structural stand-in, not just a cheaper double of
// scripts/test-wasm-plan.mjs).
//
// Requires a real `wasm-tools` and `wasmtime` binary on PATH (the
// Bytecode Alliance CLIs, not npm packages - see
// https://github.com/bytecodealliance/wasm-tools and
// https://github.com/bytecodealliance/wasmtime), and `pnpm build` to
// have already produced dist/cdktn.wasm (same prerequisite as every
// other test here - see the README).

/** Decodes a `wasmtime run --invoke`d `result<string, string>`'s wave-encoded `ok("...")`/`err("...")` text back into `{ tag, value }`. */
function decodeWaveResult(stdout) {
  const match = /^(ok|err)\("((?:\\.|[^"\\])*)"\)\s*$/s.exec(stdout);
  if (match === null) {
    throw new Error(`Unexpected wasmtime --invoke output: ${stdout}`);
  }
  const [, tag, body] = match;
  // Wave's string escaping is a superset of JSON's for every sequence
  // this component's own canned output (or a real `cdk.tf.json`
  // template summary) ever produces (`\n`, `\"`, `\\`) - good enough
  // without a real wave parser.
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
      // wasm-tools compose only plugs in `local:cdktn/terraform-executor`
      // (see scripts/compose-wasmtime-component.mjs) - every other
      // import is still a standard `wasi:*` one, satisfied by
      // `wasmtime run`'s own built-in implementation. `-S http=y`:
      // dist/cdktn.wasm's build pulls in `wasi:http` structurally (jco's
      // node-builtin wiring - see world.wit's comment on
      // `wasi:cli/environment`), even though no export here ever makes
      // an HTTP call; off by default, so it still needs enabling.
      "-S",
      "http=y",
      // Mirrors scripts/wasm-host.mjs's own `_setCwd("/workspace")` -
      // `src/synthesize.mjs` writes/reads every path relative to this
      // (`cdktf.out`, not `/workspace/cdktf.out`), the same way a real
      // `node` process's `process.chdir` would.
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

// Fails loudly, not with some confusing WASI filesystem error deep in
// `diff()`, if composition left any `local:cdktn/*` import unsatisfied
// (a regression in wit/terraform-executor-virtual/world.wit, or in
// wit/cdktn/world.wit itself, that broke the name/signature match
// `wasm-tools compose` relies on).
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
  // Exact match, not a regex (unlike scripts/test-wasm-plan.mjs's real
  // `terraform plan` output, whose exact wording isn't this project's
  // own to pin down) - the virtualized executor's own canned text is
  // entirely src/terraform-executor-virtual.mjs's, so asserting it
  // verbatim here also catches the real `cwd` the composed component
  // threaded through from a real synthesized stack.
  assert.equal(
    value,
    "Initializing the backend...\n\n" +
      "Terraform has been successfully initialized! (virtualized terraform-executor, cwd=/workspace/cdktf.out/stacks/WasiDemoStack)\n\n" +
      "Terraform will perform the following actions:\n\n" +
      '  # aws_s3_bucket.DemoBucket will be created\n  + resource "aws_s3_bucket" "DemoBucket" {\n      + bucket = "cdktn-wasmtime-compose-demo"\n    }\n\n' +
      '  # aws_s3_bucket_policy.DemoBucketPolicy will be created\n  + resource "aws_s3_bucket_policy" "DemoBucketPolicy" {\n      + bucket = (known after apply)\n    }\n\n' +
      "Plan: 2 to add, 0 to change, 0 to destroy. (virtualized, cwd=/workspace/cdktf.out/stacks/WasiDemoStack)\n",
  );
} finally {
  await rm(hostDir, { recursive: true, force: true });
}

console.log(
  "OK: `wasm-tools compose` + `wasmtime run --invoke` ran diff() against a real app, through a virtualized terraform-executor.",
);

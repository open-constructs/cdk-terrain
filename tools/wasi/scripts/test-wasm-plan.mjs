// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";
import { instantiateComponent } from "./wasm-host.mjs";

// This component's `/workspace` preopen is where `src/synthesize.mjs`
// writes the synthesized `cdk.tf.json` the imported `terraform-executor`
// runs against - a fresh host directory per test run keeps that isolated
// from any other run (or a manual invocation) that might have left
// behind a `.terraform`/`terraform.tfstate` of its own.
const hostDir = await mkdtemp(join(tmpdir(), "cdktn-wasi-plan-"));

try {
  const extraPreopens = await prepareFixtureWorkspace(hostDir);
  const root = await instantiateComponent({ hostDir, extraPreopens });
  const output = await root.diff();
  console.log(output);
  assert.match(output, /# aws_s3_bucket\.DemoBucket will be created/);
  assert.match(
    output,
    /# aws_s3_bucket_policy\.DemoBucketPolicy will be created/,
  );
  assert.match(output, /Plan: 2 to add, 0 to change, 0 to destroy\./);
} finally {
  await rm(hostDir, { recursive: true, force: true });
}

console.log(
  "OK: the componentized diff() ran a real `terraform init` + `plan` against a real app.",
);

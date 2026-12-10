// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { diff } from "../src/diff.mjs";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";
import { createTerraformExecutor } from "./terraform-executor-host.mjs";

// `diff()` always synthesizes under the given workspaceDir (see
// src/synthesize.mjs) - pass a fresh one so a previous (or concurrent)
// run's `.terraform`/`terraform.tfstate` can't leak into this one.
const workspaceDir = await mkdtemp(join(tmpdir(), "cdktn-wasi-plan-"));

try {
  await prepareFixtureWorkspace(workspaceDir);
  const executor = createTerraformExecutor();
  const output = await diff(executor, { workspaceDir });
  console.log(output);
  assert.match(output, /# aws_s3_bucket\.DemoBucket will be created/);
  assert.match(
    output,
    /# aws_s3_bucket_policy\.DemoBucketPolicy will be created/,
  );
  assert.match(output, /Plan: 2 to add, 0 to change, 0 to destroy\./);
} finally {
  await rm(workspaceDir, { recursive: true, force: true });
}

console.log(
  "OK: diff() ran a real `terraform init` + `plan` against a real app.",
);

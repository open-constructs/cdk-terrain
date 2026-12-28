// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { diff } from "../src/diff.mjs";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";
import { createTerraformExecutor } from "./terraform-executor-host.mjs";

// Use a fresh workspace so earlier runs cannot leak state.
const workspaceDir = await mkdtemp(join(tmpdir(), "cdktn-wasi-plan-"));

try {
  await prepareFixtureWorkspace(workspaceDir);
  const executor = createTerraformExecutor();
  const output = await diff(executor, { workspaceDir });
  console.log(output);
  assert.match(output, /# null_resource\.DemoResourceA will be created/);
  assert.match(output, /# null_resource\.DemoResourceB will be created/);
  assert.match(output, /Plan: 2 to add, 0 to change, 0 to destroy\./);
} finally {
  await rm(workspaceDir, { recursive: true, force: true });
}

console.log(
  "OK: diff() ran a real `terraform init` + `plan` against a real app.",
);

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { synthesize, singleStackWorkingDirectory } from "../src/synthesize.mjs";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";

const workspaceDir = await mkdtemp(join(tmpdir(), "cdktn-wasi-synth-"));

try {
  await prepareFixtureWorkspace(workspaceDir);
  const summary = await synthesize({ workspaceDir });
  console.error(summary);
  const cwd = singleStackWorkingDirectory(workspaceDir);
  const template = await readFile(join(cwd, "cdk.tf.json"), "utf8");
  process.stdout.write(template + "\n");
} finally {
  await rm(workspaceDir, { recursive: true, force: true });
}

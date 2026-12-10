// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { version } from "../src/version.mjs";
import { help } from "../src/help.mjs";
import { prepareFixtureWorkspace } from "./prepare-fixture-workspace.mjs";
import { instantiateComponent } from "./wasm-host.mjs";

// `cdktn`'s `App` constructor touches its `outdir` even for `version()`/
// `help()`, which never actually read or write a file there, so every
// call still needs a real preopen - see world.wit's comment on the
// wasi:filesystem imports.
const hostDir = await mkdtemp(join(tmpdir(), "cdktn-wasi-state-"));

try {
  const extraPreopens = await prepareFixtureWorkspace(hostDir);
  const root = await instantiateComponent({ hostDir, extraPreopens });

  const synthesizeSummary = await root.synthesize();
  assert.match(synthesizeSummary, /^Synthesized 1 stack\(s\): WasiDemoStack$/);
  const template = await readFile(
    join(hostDir, "cdktf.out/stacks/WasiDemoStack/cdk.tf.json"),
    "utf8",
  );
  assert.ok(
    JSON.parse(template).resource.aws_s3_bucket,
    "expected a real cdk.tf.json to have been written",
  );

  const listStacksOutput = await root.listStacks();
  assert.equal(listStacksOutput, "WasiDemoStack");

  assert.equal(await root.version(), version());
  assert.equal(await root.help(), help());
} finally {
  await rm(hostDir, { recursive: true, force: true });
}

console.log(
  "OK: the componentized synthesize()/list-stacks()/version()/help() all behaved as expected against a real app.",
);

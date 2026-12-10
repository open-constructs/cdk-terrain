// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, readManifest } from "./synthesize.mjs";

/**
 * `cdktn ls` equivalent: synthesizes a real app and returns the ids of
 * every stack it produced, one per line - unlike `deploy`/`diff`/
 * `destroy`, listing isn't restricted to a single stack.
 */
export async function listStacks(options) {
  await synthesize(options);
  const manifest = readManifest(options?.workspaceDir, options?.outdir);
  return Object.keys(manifest.stacks).join("\n");
}

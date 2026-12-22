// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, readManifest } from "./synthesize.mjs";

/**
 * Synthesizes the app and returns every stack id, one per line.
 */
export async function listStacks(options) {
  await synthesize(options);
  const manifest = readManifest(options?.workspaceDir, options?.outdir);
  return Object.keys(manifest.stacks).join("\n");
}

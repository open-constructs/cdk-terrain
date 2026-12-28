// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Destroys the single synthesized stack through the given terraform executor.
 */
export async function destroy(executor, options) {
  await synthesize(options);
  const cwd = singleStackWorkingDirectory(
    options?.workspaceDir,
    options?.outdir,
  );
  return executor.destroy(cwd);
}

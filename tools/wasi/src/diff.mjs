// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Plans the single synthesized stack through the given terraform executor.
 */
export async function diff(executor, options) {
  await synthesize(options);
  const cwd = singleStackWorkingDirectory(
    options?.workspaceDir,
    options?.outdir,
  );
  const initOutput = executor.init(cwd);
  const planOutput = executor.plan(cwd);
  return [initOutput, planOutput].join("\n");
}

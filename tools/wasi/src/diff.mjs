// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Reports what a real `terraform`/`tofu` plan would do against a real
 * app, by actually running `init` then `plan` through the given
 * `terraform-executor` - see src/deploy.mjs's own comment for why this
 * indirection exists at all.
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

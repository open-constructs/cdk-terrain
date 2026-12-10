// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Destroys what `deploy()` created for a real app by running the real
 * `terraform`/`tofu` binary's own `destroy -auto-approve` against its
 * one synthesized stack's working directory, through the given
 * `terraform-executor` - see src/deploy.mjs's own comment for why this
 * indirection exists at all. It reads the resource graph back from that
 * directory's own real Terraform state, the same way a real
 * `terraform destroy` always has, rather than this component tracking
 * anything itself.
 */
export async function destroy(executor, options) {
  await synthesize(options);
  const cwd = singleStackWorkingDirectory(
    options?.workspaceDir,
    options?.outdir,
  );
  return executor.destroy(cwd);
}

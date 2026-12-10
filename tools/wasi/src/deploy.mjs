// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Deploys a real app by running the real `terraform`/`tofu` binary -
 * `init` then `apply -auto-approve` - against its one synthesized
 * stack's working directory, through the given `terraform-executor`
 * (see world.wit's imported interface of the same name;
 * src/cdktn-entry.mjs wires the WASI guest's own binding of it in here,
 * scripts/test-plan.mjs wires a plain Node one for the reference test).
 * A WASI guest can't exec a subprocess itself, so this indirection is
 * how a real terraform/tofu run happens at all.
 */
export async function deploy(executor, options) {
  await synthesize(options);
  const cwd = singleStackWorkingDirectory(
    options?.workspaceDir,
    options?.outdir,
  );
  const initOutput = executor.init(cwd);
  const applyOutput = executor.apply(cwd);
  return [initOutput, applyOutput].join("\n");
}

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { synthesize, singleStackWorkingDirectory } from "./synthesize.mjs";

/**
 * Deploys the single synthesized stack through the given terraform executor.
 *
 * A WASI guest cannot spawn a subprocess, so the host runs `terraform`.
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

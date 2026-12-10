// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { execFileSync } from "node:child_process";

/**
 * Host-side implementation of the `terraform-executor` WIT import (see
 * ../wit/cdktn/world.wit) - the one place a `terraform`/`tofu` binary is
 * actually spawned as a subprocess, which a WASI guest can never do
 * itself. `toHostPath` translates the guest-visible `cwd` (under the
 * component's `/tmp` preopen) back to a real host directory; plain Node
 * callers (see scripts/test-plan.mjs) pass the default identity function
 * since there's no guest/host split to translate across there.
 */
export function createTerraformExecutor({
  toHostPath = (cwd) => cwd,
  binary = process.env.TERRAFORM_BINARY_NAME || "terraform",
  env = process.env,
} = {}) {
  function run(args, cwd) {
    try {
      return execFileSync(binary, args, {
        cwd: toHostPath(cwd),
        env,
        encoding: "utf8",
      });
    } catch (error) {
      throw new Error(error.stdout || error.stderr || error.message, {
        cause: error,
      });
    }
  }

  return {
    init: (cwd) => run(["init", "-no-color", "-input=false"], cwd),
    plan: (cwd) => run(["plan", "-no-color", "-input=false"], cwd),
    apply: (cwd) =>
      run(["apply", "-auto-approve", "-no-color", "-input=false"], cwd),
    destroy: (cwd) =>
      run(["destroy", "-auto-approve", "-no-color", "-input=false"], cwd),
  };
}

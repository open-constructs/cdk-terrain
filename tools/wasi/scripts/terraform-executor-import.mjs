// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { createTerraformExecutor } from "./terraform-executor-host.mjs";

// Host module that jco maps `local:cdktn/terraform-executor` to. It reads the
// host directory from `CDKTN_WASI_HOST_DIR`, which wasm-host.mjs sets.
function currentExecutor() {
  const hostDir = process.env.CDKTN_WASI_HOST_DIR;
  if (!hostDir) {
    throw new Error(
      "CDKTN_WASI_HOST_DIR is not set - see scripts/wasm-host.mjs",
    );
  }
  return createTerraformExecutor({
    toHostPath: (guestPath) => guestPath.replace(/^\/workspace\b/, hostDir),
    binary: process.env.TERRAFORM_BINARY_NAME,
  });
}

export const init = (cwd) => currentExecutor().init(cwd);
export const plan = (cwd) => currentExecutor().plan(cwd);
export const apply = (cwd) => currentExecutor().apply(cwd);
export const destroy = (cwd) => currentExecutor().destroy(cwd);

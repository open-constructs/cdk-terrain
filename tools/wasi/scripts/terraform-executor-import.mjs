// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { createTerraformExecutor } from "./terraform-executor-host.mjs";

// This is what `local:cdktn/terraform-executor` (see ../wit/cdktn/world.wit)
// resolves to for the transpiled component - jco's default Node target
// only auto-wires standard `wasi:*` imports to `@bytecodealliance/preview2-shim`;
// a custom interface like this one needs scripts/wasm-host.mjs's `map`
// option to point its `import` statement at a real module. `hostDir` isn't
// known until a given test picks one, so it's threaded through via
// `process.env.CDKTN_WASI_HOST_DIR` (set by wasm-host.mjs just before
// calling into the component) rather than a constructor argument, since
// nothing else gets a chance to parameterize this module.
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

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import {
  apply,
  destroy as runDestroy,
  init,
  plan,
} from "local:cdktn/terraform-executor";

const terraformExecutor = { init, plan, apply, destroy: runDestroy };

// Each export's WIT return type is `result<string, string>`, not a plain
// `string`: a JS exception that escapes a plain-`string` export aborts the
// whole StarlingMonkey instance with an opaque `unreachable` trap and no
// error detail reaching the host. Catching here and throwing a string lets
// componentize-js's generated bindings lift it into the `err` case instead.
async function asResult(run) {
  try {
    return await run();
  } catch (error) {
    throw error instanceof Error ? error.message : String(error);
  }
}

export async function synthesize() {
  return asResult(async () => {
    const { synthesize: run } = await import("./synthesize.mjs");
    return run();
  });
}

export async function deploy() {
  return asResult(async () => {
    const { deploy: run } = await import("./deploy.mjs");
    return run(terraformExecutor);
  });
}

export async function diff() {
  return asResult(async () => {
    const { diff: run } = await import("./diff.mjs");
    return run(terraformExecutor);
  });
}

export async function destroy() {
  return asResult(async () => {
    const { destroy: run } = await import("./destroy.mjs");
    return run(terraformExecutor);
  });
}

export async function listStacks() {
  return asResult(async () => {
    const { listStacks: run } = await import("./list-stacks.mjs");
    return run();
  });
}

export async function version() {
  return asResult(async () => {
    const { version: run } = await import("./version.mjs");
    return run();
  });
}

export async function help() {
  return asResult(async () => {
    const { help: run } = await import("./help.mjs");
    return run();
  });
}

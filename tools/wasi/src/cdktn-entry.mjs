// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import {
  apply,
  destroy as runDestroy,
  init,
  plan,
} from "local:cdktn/terraform-executor";

const terraformExecutor = { init, plan, apply, destroy: runDestroy };

// Exports return `result<string, string>`. An escaped JS exception from a
// plain-string export traps the whole instance without error detail.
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

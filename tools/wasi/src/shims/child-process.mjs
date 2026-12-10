// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Only referenced by `cdktn`'s asset-staging code paths this component
// never exercises (no Docker/bundling assets are synthesized here); these
// stubs just need to exist so the module loads, and must throw loudly if
// anything actually tries to spawn a process.
function notSupported() {
  throw new Error("child_process is not supported in this WASI component");
}

export const spawn = notSupported;
export const spawnSync = notSupported;
export const exec = notSupported;
export const execSync = notSupported;
export const execFile = notSupported;
export const execFileSync = notSupported;
export const fork = notSupported;
export class ChildProcess {}

export default {
  spawn,
  spawnSync,
  exec,
  execSync,
  execFile,
  execFileSync,
  fork,
  ChildProcess,
};

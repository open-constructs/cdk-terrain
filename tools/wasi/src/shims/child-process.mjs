// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Stubs for asset-staging code paths that this component never runs.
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

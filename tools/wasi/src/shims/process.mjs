// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Individual named exports, not one object behind a single `default` export:
// Rolldown's CJS interop for `require("process")` call sites copies each
// named export onto a flat object, so a single `default` alone would leave
// that object with no top-level `env`/`cwd`/etc.
let currentWorkingDirectory = "/";
const listeners = new Map();

export const env = {};
export const platform = "linux";
export const arch = "wasm32";
export const version = "v22.0.0";
export const versions = { node: "22.0.0" };
export const argv = ["node", "synthesize.mjs"];
export const exitCode = 0;

export function cwd() {
  return currentWorkingDirectory;
}

export function chdir(dir) {
  currentWorkingDirectory = dir;
}

export function nextTick(fn, ...args) {
  queueMicrotask(() => fn(...args));
}

export function emitWarning() {}
export function on(event, listener) {
  listeners.set(event, [...(listeners.get(event) ?? []), listener]);
}
export function once(event, listener) {
  on(event, listener);
}
export function off(event, listener) {
  listeners.set(
    event,
    (listeners.get(event) ?? []).filter((entry) => entry !== listener),
  );
}
export const removeListener = off;

export function getuid() {
  return 0;
}
export function getgid() {
  return 0;
}

export const stdout = { write: () => true };
export const stderr = { write: () => true };

export default {
  env,
  platform,
  arch,
  version,
  versions,
  argv,
  exitCode,
  cwd,
  chdir,
  nextTick,
  emitWarning,
  on,
  once,
  off,
  removeListener,
  getuid,
  getgid,
  stdout,
  stderr,
};

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Only referenced by `cdktn`'s asset-staging code paths this component
// never exercises (no Docker/file assets are synthesized here); jco's
// `node:os` wrapper re-exports this exact named list regardless of which
// of them our bundle actually calls, so every one needs a stub.
export const EOL = "\n";
export const arch = () => "wasm32";
export const availableParallelism = () => 1;
export const constants = {};
export const cpus = () => [];
export const devNull = "/dev/null";
export const endianness = () => "LE";
export const freemem = () => 0;
export const getPriority = () => 0;
export const homedir = () => "/tmp";
export const hostname = () => "localhost";
export const loadavg = () => [0, 0, 0];
export const machine = () => "wasm32";
export const networkInterfaces = () => ({});
export const platform = () => "linux";
export const release = () => "0.0.0";
export const setPriority = () => {};
export const tmpdir = () => "/tmp";
export const totalmem = () => 0;
export const type = () => "Linux";
export const uptime = () => 0;
export const userInfo = () => ({
  username: "",
  uid: -1,
  gid: -1,
  shell: null,
  homedir: "/tmp",
});
export const version = () => "0.0.0";

export default {
  EOL,
  arch,
  availableParallelism,
  constants,
  cpus,
  devNull,
  endianness,
  freemem,
  getPriority,
  homedir,
  hostname,
  loadavg,
  machine,
  networkInterfaces,
  platform,
  release,
  setPriority,
  tmpdir,
  totalmem,
  type,
  uptime,
  userInfo,
  version,
};

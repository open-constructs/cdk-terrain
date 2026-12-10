// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Delegates to jco-std's own `node:fs`, backed directly by `wasi:filesystem`
// (see scripts/build.mjs's `nodejsVfsVia: "wasi-filesystem"`), instead of
// hand-rolling fs ops against `wasi:filesystem/preopens` here. jco-std has
// shipped exactly this since before this file's previous hand-rolled
// version was written - see jco's own packages/jco/test/node/vfs.js, which
// exercises the same path against the starlingmonkey/quickjs backends, not
// jco's own Node-hosted execution. No WASI preopen handling or Node-error
// mapping needed here anymore; jco-std's real implementation already does
// both, more completely than the version this replaced.
//
// Kept as its own file (not imported directly from src/synthesize.mjs) so
// a plain Node host (scripts/test-plan.mjs) still falls back to real
// `node:fs`: under plain Node, this import resolves to jco-std's real
// `fs.js`, whose `fs/host-imports` import target (`jco:node/fs@0.1.0`) is
// not a real Node specifier and throws - the same failure shape the old
// hand-rolled version got from its own `wasi:filesystem/preopens@0.2.12`
// import, so src/synthesize.mjs's existing try/catch fallback needs no
// changes.
import fs from "@bytecodealliance/jco-std/wasi/0.2.x/node/24.x.x/fs";

export * from "@bytecodealliance/jco-std/wasi/0.2.x/node/24.x.x/fs";
export default fs;

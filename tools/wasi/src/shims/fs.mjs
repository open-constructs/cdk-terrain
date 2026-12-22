// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Delegates to the jco-std `node:fs`, which uses `wasi:filesystem`.
//
// This file stays separate so a plain Node host fails the import and falls
// back to real `node:fs` in src/synthesize.mjs.
import fs from "@bytecodealliance/jco-std/wasi/0.2.x/node/24.x.x/fs";

export * from "@bytecodealliance/jco-std/wasi/0.2.x/node/24.x.x/fs";
export default fs;

// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Delegates to jco-std's own `node:url` instead of hand-rolling just the
// one call this project's real app dependency needs
// (`terraconstructs`' own `lib/aws/compute/apigateway-util.js`:
// `url.format({ query: actionParams })`). `createUrl()` is pure except
// relative path resolution, which reads WASI cwd - the same
// `wasi:cli/environment@0.2.12` import `shims/fs.mjs`/`shims/process.mjs`
// already rely on, already declared in wit/cdktn/world.wit. No `legacy`
// second argument: that's only for matching Node's own unenv-wrapped `Url`
// class byte-for-byte, which nothing here needs - jco-std's own built-in
// legacy `Url`/`format`/`parse`/`resolve` already implement the real
// object-to-querystring `format()` form (and the rest of the legacy API)
// correctly, not just the one call this file used to hand-roll.
//
// Kept as its own file (not imported directly from src/synthesize.mjs) so
// a plain Node host (scripts/test-plan.mjs) still falls back to real
// `node:url`: under plain Node, `wasi:cli/environment@0.2.12` isn't a real
// specifier, so this file's own import throws and synthesize.mjs's
// existing try/catch fallback takes over, same as the old shim's version.
import { createUrl } from "@bytecodealliance/jco-std/wasi/0.2.x/node/24.x.x/url";
import { getEnvironment, initialCwd } from "wasi:cli/environment@0.2.12";

const url = createUrl({ getEnvironment, initialCwd });

export const {
  Url,
  parse,
  resolve,
  resolveObject,
  format,
  URL,
  URLPattern,
  URLSearchParams,
  domainToASCII,
  domainToUnicode,
  pathToFileURL,
  fileURLToPath,
  fileURLToPathBuffer,
  urlToHttpOptions,
} = url;
export default url;

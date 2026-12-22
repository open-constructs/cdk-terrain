// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Delegates to the jco-std `node:url`.
//
// This file stays separate so a plain Node host fails the import and falls
// back to real `node:url` in src/synthesize.mjs.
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

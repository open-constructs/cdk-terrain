// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Tokenization, DefaultTokenResolver, StringConcat } from "./tokens";
import { resolve as resolveObject } from "./tokens/private/resolve";
import { Construct } from "constructs";

const TOKEN_RESOLVER = new DefaultTokenResolver(new StringConcat());

/**
 * Resolves all tokens in an object using the default token resolver
 * @param scope The construct the tokens are resolved in
 * @param obj The object to resolve
 * @param preparing Whether this is the preparation pass rather than the final resolution
 * @param suppressKeyTemplateEscaping Whether to skip escaping literal template sequences in object keys (for already-resolved trees)
 * @returns The object with all tokens resolved
 */
export function resolve<T>(
  scope: Construct,
  obj: T,
  preparing = false,
  suppressKeyTemplateEscaping = false,
): T {
  if (suppressKeyTemplateEscaping) {
    return resolveObject(obj, {
      scope,
      preparing,
      resolver: TOKEN_RESOLVER,
      previousContext: {
        scope,
        preparing,
        resolve: (x: any) => x,
        registerPostProcessor: () => {},
        suppressKeyTemplateEscaping: true,
      },
    });
  }
  return Tokenization.resolve(obj, {
    scope,
    preparing,
    resolver: TOKEN_RESOLVER,
  });
}

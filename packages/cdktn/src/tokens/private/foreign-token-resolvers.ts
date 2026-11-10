// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IForeignTokenResolver, IResolveContext } from "../resolvable";

const glob = global as any;

/**
 * Process-global registry of foreign token resolvers.
 *
 * Like the TokenMap, the registry is shared by every copy of the library
 * loaded in the process.
 */
export class ForeignTokenResolvers {
  /**
   * Whether any resolver is registered.
   */
  public static hasAny(): boolean {
    return ForeignTokenResolvers.list().length > 0;
  }

  private static list(): IForeignTokenResolver[] {
    if (!glob.__cdktfForeignTokenResolvers) {
      glob.__cdktfForeignTokenResolvers = [];
    }
    return glob.__cdktfForeignTokenResolvers;
  }

  public static register(resolver: IForeignTokenResolver): void {
    const list = ForeignTokenResolvers.list();
    if (!list.includes(resolver)) {
      list.push(resolver);
    }
  }

  public static unregister(resolver: IForeignTokenResolver): void {
    const list = ForeignTokenResolvers.list();
    const index = list.indexOf(resolver);
    if (index !== -1) {
      list.splice(index, 1);
    }
  }

  /**
   * If a registered resolver claims `value`, returns the cdktn value it
   * translates to; otherwise returns `value` itself (same reference).
   */
  public static translate(value: any, context: IResolveContext): any {
    const list = ForeignTokenResolvers.list();
    if (list.length === 0) {
      return value;
    }
    for (const resolver of list) {
      if (claims(resolver, value)) {
        return resolver.resolve(value, context);
      }
    }
    return value;
  }
}

/**
 * Asks a resolver whether it claims the value, based on the value's type.
 */
function claims(resolver: IForeignTokenResolver, value: any): boolean {
  switch (typeof value) {
    case "string":
      return resolver.claimsString(value);
    case "number":
      return resolver.claimsNumber(value);
    case "object":
      return Array.isArray(value) && resolver.claimsList(value);
    default:
      return false;
  }
}

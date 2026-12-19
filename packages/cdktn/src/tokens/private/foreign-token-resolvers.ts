// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IConstruct } from "constructs";
import { IForeignTokenResolver, IResolveContext } from "../resolvable";

const glob = global as any;

/**
 * Returns the resolvers registered on the stack that owns `scope`.
 */
export type ScopedForeignTokenResolverLookup = (
  scope: IConstruct,
) => readonly IForeignTokenResolver[];

/**
 * Process-global registry of foreign token resolvers.
 *
 * Like the TokenMap, the registry is shared by every copy of the library
 * loaded in the process.
 */
export class ForeignTokenResolvers {
  // Set by the first stack-scoped registration; the stack module passes it in
  // so this module needn't import TerraformStack.
  private static scopedLookup?: ScopedForeignTokenResolverLookup;

  /**
   * Whether any resolver may apply: a process-global one is registered, or a
   * stack-scoped one has been registered in this process.
   */
  public static hasAny(): boolean {
    return (
      ForeignTokenResolvers.scopedLookup !== undefined ||
      ForeignTokenResolvers.list().length > 0
    );
  }

  /**
   * Makes `translate` also consult the resolvers that `lookup` returns for
   * the resolve context's scope, before the process-global ones.
   */
  public static enableScoped(lookup: ScopedForeignTokenResolverLookup): void {
    ForeignTokenResolvers.scopedLookup = lookup;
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
   * If a resolver scoped to the stack of `context.scope`, or else a
   * process-global one, claims `value`, returns the cdktn value it translates
   * to; otherwise returns `value` itself (same reference).
   */
  public static translate(value: any, context: IResolveContext): any {
    if (!ForeignTokenResolvers.hasAny()) {
      return value;
    }
    const scoped = ForeignTokenResolvers.scopedLookup?.(context.scope) ?? [];
    for (const list of [scoped, ForeignTokenResolvers.list()]) {
      for (const resolver of list) {
        if (claims(resolver, value)) {
          return resolver.resolve(value, context);
        }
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

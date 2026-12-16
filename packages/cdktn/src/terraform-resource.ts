// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import { Lazy, Token } from "./tokens";
import { TerraformElement } from "./terraform-element";
import { TerraformProvider } from "./terraform-provider";
import {
  keysToSnakeCase,
  deepMerge,
  dependsOnToTerraform,
  processDynamicAttributes,
  processDynamicAttributesForHcl,
} from "./util";
import { ITerraformDependable } from "./terraform-dependable";
import { ref, dependable, indexAccess } from "./tfExpression";
import { IResolvable, IResolveContext } from "./tokens/resolvable";
import { captureCreationStack } from "./tokens/private/stack-trace";
import { ProviderFeature } from "./provider-feature-constraints";
import { IInterpolatingParent } from "./terraform-addressable";
import { ITerraformIterator } from "./terraform-iterator";
import { Precondition, Postcondition } from "./terraform-conditions";
import { TerraformCount } from "./terraform-count";
import {
  SSHProvisionerConnection,
  WinrmProvisionerConnection,
} from "./terraform-provisioner";
import { ok as assert } from "assert";
import {
  FileProvisioner,
  LocalExecProvisioner,
  RemoteExecProvisioner,
} from "./terraform-provisioner";
import { ValidateFeatureTargetSupport } from "./validations/target-versions";
import { ValidateLifecycleDestroyTargetSupport } from "./validations/validate-lifecycle-destroy";
import { TerraformStack } from "./terraform-stack";
import {
  movedToResourceOfDifferentType,
  resourceGivenTwoMoveOperationsById,
  resourceGivenTwoMoveOperationsByTarget,
  resourceGivenTwoMoveOperationsByTargetAndId,
} from "./errors";

const TERRAFORM_RESOURCE_SYMBOL = Symbol.for("cdktf/TerraformResource");

export interface ITerraformResource {
  readonly terraformResourceType: string;
  readonly fqn: string;
  readonly friendlyUniqueId: string;

  dependsOn?: string[];
  count?: number | TerraformCount;
  provider?: TerraformProvider;
  lifecycle?: TerraformResourceLifecycle;
  forEach?: ITerraformIterator;

  interpolationForAttribute(terraformAttribute: string): IResolvable;
}

export interface TerraformResourceLifecycle {
  readonly createBeforeDestroy?: boolean;
  readonly preventDestroy?: boolean;
  /**
   * When false, destroying or replacing the resource removes it from state
   * and leaves the real object in place ("forget"). Unlike `preventDestroy`,
   * which refuses to plan the destroy, the plan goes ahead. Removing the
   * resource from the configuration deletes it on Terraform and forgets it
   * on OpenTofu; use a `removed` block for that case.
   *
   * OpenTofu exits 1 after forgetting on `destroy` unless `apply` is given
   * `-suppress-forget-errors`.
   *
   * `false` requires Terraform 1.16.0 or OpenTofu 1.12.0, checked against
   * `targetVersions` at synth. OpenTofu before 1.12.4 fails `tofu plan -out`
   * when such a resource is replaced (a synth warning). Managed resources
   * only: data sources reject it at synth.
   *
   * @default true
   */
  readonly destroy?: boolean;
  readonly ignoreChanges?: string[] | "all";
  readonly replaceTriggeredBy?: Array<ITerraformDependable | string>;
  readonly precondition?: Precondition[];
  readonly postcondition?: Postcondition[];
}

/**
 * prepares a lifecycle object for being rendered as JSON
 * currently this function:
 *  - converts all replaceTriggeredBy items to plain references (without the ${} wrapper, like dependsOn)
 */
export function lifecycleToTerraform(
  lifecycle?: TerraformResourceLifecycle,
): TerraformResourceLifecycle | undefined {
  if (!lifecycle) {
    return undefined;
  }

  return {
    ...lifecycle,
    ...(lifecycle?.replaceTriggeredBy?.length
      ? {
          replaceTriggeredBy: lifecycle?.replaceTriggeredBy?.map((x) => {
            if (typeof x === "string") {
              return Lazy.stringValue({
                produce: (context) => {
                  context.suppressBraces = true;
                  return x;
                },
              });
            } else {
              return dependable(x);
            }
          }),
        }
      : undefined),
  };
}

export interface TerraformMetaArguments {
  readonly dependsOn?: ITerraformDependable[];
  readonly count?: number | TerraformCount;
  readonly provider?: TerraformProvider;
  readonly lifecycle?: TerraformResourceLifecycle;
  readonly forEach?: ITerraformIterator;
  readonly provisioners?: Array<
    FileProvisioner | LocalExecProvisioner | RemoteExecProvisioner
  >;
  readonly connection?: SSHProvisionerConnection | WinrmProvisionerConnection;
}

export interface TerraformProviderGeneratorMetadata {
  readonly providerName: string;
  readonly providerVersionConstraint?: string;
  readonly providerVersion?: string;
}

export interface TerraformResourceConfig extends TerraformMetaArguments {
  readonly terraformResourceType: string;
  readonly terraformGeneratorMetadata?: TerraformProviderGeneratorMetadata;
}

export interface TerraformResourceMoveByTarget {
  readonly moveTarget: string;
  readonly index?: string | number;
}

export interface TerraformResourceMoveById {
  readonly to: string;
  readonly from: string;
}

export interface TerraformResourceImport {
  readonly id: string;
  readonly provider?: TerraformProvider;
}

/**
 * A Terraform managed resource (`resource` block): an infrastructure object whose lifecycle Terraform manages
 * through a provider and tracks in state.
 */
export class TerraformResource
  extends TerraformElement
  implements ITerraformResource, ITerraformDependable, IInterpolatingParent
{
  public readonly terraformResourceType: string;
  public readonly terraformGeneratorMetadata?: TerraformProviderGeneratorMetadata;

  // TerraformMetaArguments

  public dependsOn?: string[];
  public count?: number | TerraformCount;
  public provider?: TerraformProvider;
  public lifecycle?: TerraformResourceLifecycle;
  public forEach?: ITerraformIterator;
  public connection?: SSHProvisionerConnection | WinrmProvisionerConnection;
  public provisioners?: Array<
    FileProvisioner | LocalExecProvisioner | RemoteExecProvisioner
  >;
  private _imported?: TerraformResourceImport;
  private _movedByTarget?: TerraformResourceMoveByTarget;
  private _movedById?: TerraformResourceMoveById;
  private _hasMoved = false;

  constructor(scope: Construct, id: string, config: TerraformResourceConfig) {
    super(scope, id, config.terraformResourceType);
    Object.defineProperty(this, TERRAFORM_RESOURCE_SYMBOL, { value: true });

    this.terraformResourceType = config.terraformResourceType;
    this.terraformGeneratorMetadata = config.terraformGeneratorMetadata;
    if (Array.isArray(config.dependsOn)) {
      this.dependsOn = config.dependsOn.map((dependency) =>
        dependable(dependency),
      );
    }
    this.count = config.count;
    this.provider = config.provider;
    this.lifecycle = config.lifecycle;
    this.forEach = config.forEach;
    this.provisioners = config.provisioners;
    this.connection = config.connection;
    // a closure, not a member, so no name can clash with generated attributes
    this.node.addValidation(
      new ValidateLifecycleDestroyTargetSupport(this, () => {
        // the override wins over the field, as in the synthesized block
        const override = this.rawOverrides.lifecycle;
        return typeof override === "object" &&
          override !== null &&
          "destroy" in override
          ? override.destroy === false
          : this.lifecycle?.destroy === false;
      }),
    );
  }

  public static isTerraformResource(x: any): x is TerraformResource {
    return (
      x !== null && typeof x === "object" && TERRAFORM_RESOURCE_SYMBOL in x
    );
  }

  public hasResourceMove() {
    return this._movedById || this._movedByTarget;
  }

  public getStringAttribute(terraformAttribute: string) {
    return Token.asString(this.interpolationForAttribute(terraformAttribute));
  }

  public getNumberAttribute(terraformAttribute: string) {
    return Token.asNumber(this.interpolationForAttribute(terraformAttribute));
  }

  public getListAttribute(terraformAttribute: string) {
    return Token.asList(this.interpolationForAttribute(terraformAttribute));
  }

  public getBooleanAttribute(terraformAttribute: string) {
    return this.interpolationForAttribute(terraformAttribute);
  }

  public getNumberListAttribute(terraformAttribute: string) {
    return Token.asNumberList(
      this.interpolationForAttribute(terraformAttribute),
    );
  }

  public getStringMapAttribute(terraformAttribute: string) {
    return Token.asStringMap(
      this.interpolationForAttribute(terraformAttribute),
    );
  }

  public getNumberMapAttribute(terraformAttribute: string) {
    return Token.asNumberMap(
      this.interpolationForAttribute(terraformAttribute),
    );
  }

  public getBooleanMapAttribute(terraformAttribute: string) {
    return Token.asBooleanMap(
      this.interpolationForAttribute(terraformAttribute),
    );
  }

  public getAnyMapAttribute(terraformAttribute: string) {
    return Token.asAnyMap(this.interpolationForAttribute(terraformAttribute));
  }

  /**
   * Adds a dependency on another element, rendered in `depends_on` after the
   * existing entries of `dependsOn`.
   *
   * @experimental
   */
  public addDependsOn(dependency: ITerraformDependable): void {
    this.dependsOn = [...(this.dependsOn ?? []), dependable(dependency)];
  }

  public get terraformMetaArguments(): { [name: string]: any } {
    assert(
      !this.forEach || typeof this.count === "undefined",
      `forEach and count are both set, but they are mutually exclusive. You can only use either of them. Check the resource at path: ${this.node.path}`,
    );

    return {
      dependsOn: dependsOnToTerraform(this.node.path, this.dependsOn),
      count: TerraformCount.isTerraformCount(this.count)
        ? this.count.toTerraform()
        : this.count,
      provider: this.provider?.fqn,
      lifecycle: lifecycleToTerraform(this.lifecycle),
      forEach: this.forEach?._getForEachExpression(),
      connection: this.connection,
    };
  }

  // jsii can't handle abstract classes?
  protected synthesizeAttributes(): { [name: string]: any } {
    return {};
  }
  protected synthesizeHclAttributes(): { [name: string]: any } {
    return {};
  }

  /**
   * Wraps a write-only attribute's already-mapped value so that
   * `ProviderFeature.WRITE_ONLY_ATTRIBUTES` usage is registered at
   * *resolve* time instead of at mutation time (setter/constructor).
   * Called by generated bindings from `synthesizeAttributes()` and
   * `synthesizeHclAttributes()`, e.g.
   * `secret_key_wo: this.markWriteOnlyAttribute(cdktn.stringToTerraform(this._secretKeyWo))`;
   * not intended to be called directly.
   *
   * `undefined` passes through completely unchanged, so the existing
   * undefined-filtering that omits unset attributes from synthesized
   * output (see `resolve()` in `tokens/private/resolve.ts`, and the
   * `value.value !== undefined` filter in generated
   * `synthesizeHclAttributes()`) keeps working untouched. `null` is also
   * passed through unchanged: it already renders as an explicit
   * null-out and must not arm the validation either.
   *
   * Any other value - including one that will itself resolve to nothing
   * (e.g. a `Lazy`/`IResolvable` producer with no value to contribute) -
   * is wrapped in a token whose `resolve()` defers to the real resolver
   * first and registers usage only if what comes back is not
   * `null`/`undefined`; the resolved value is then returned unchanged,
   * so what actually renders is untouched by this wrapper. A producer
   * that resolves to `undefined` therefore neither registers usage nor
   * leaves anything behind in the synthesized attribute - the omission
   * behaves exactly as if the attribute had never been set.
   *
   * Registration goes through `_registerResolveDiscoveredProviderFeatureUsage`
   * rather than `registerProviderFeatureUsage`: usage here is only known at
   * resolve time, and a given element can be resolved across many
   * synthesis passes over its lifetime (repeated `app.synth()` calls,
   * tests reusing a construct tree), so it must represent only the CURRENT
   * pass rather than accumulate forever. Every validation-enabled entry
   * point (`App.synth`; `Testing.synth`/`synthHcl` with validations;
   * `StackSynthesizer.synthesize`) runs a prepare step that deactivates any
   * stale registration and then resolves every element's `toTerraform()`
   * before that same entry point's validations run - see
   * `TerraformStack._runPreparingResolve` - so whatever this closure
   * (re-)registers during that prepare step is always visible to the
   * validation that reads it afterwards, and nothing left over from an
   * earlier pass leaks into the current one.
   */
  protected markWriteOnlyAttribute(value: any): any {
    if (value === undefined || value === null) {
      return value;
    }

    return {
      creationStack: captureCreationStack(),
      // Arrow function: `this` stays the resource lexically. `toString()`
      // below must remain a shorthand method instead - its `this` is the
      // wrapper token object being stringified.
      resolve: (context: IResolveContext): any => {
        const resolved = context.resolve(value);
        if (resolved != null) {
          this._registerResolveDiscoveredProviderFeatureUsage(
            ProviderFeature.WRITE_ONLY_ATTRIBUTES,
          );
        }
        return resolved;
      },
      toString(): string {
        return Token.asString(this);
      },
    } as IResolvable;
  }

  /**
   * Adds this resource to the terraform JSON output.
   */
  public toTerraform(): any {
    const attributes = deepMerge(
      processDynamicAttributes(this.synthesizeAttributes()),
      keysToSnakeCase(this.terraformMetaArguments),
      {
        provisioner: this.provisioners?.map(({ type, ...props }) => ({
          [type]: keysToSnakeCase(props),
        })),
      },
      this.rawOverrides,
    );

    attributes["//"] = {
      ...(attributes["//"] ?? {}),
      ...this.constructNodeMetadata,
    };

    const movedBlock = this._buildMovedBlock();
    return {
      resource: this._hasMoved
        ? undefined
        : {
            [this.terraformResourceType]: {
              [this.friendlyUniqueId]: attributes,
            },
          },
      moved: movedBlock
        ? [
            {
              to: movedBlock.to,
              from: movedBlock.from,
            },
          ]
        : undefined,
      import: this._imported
        ? [
            {
              provider: this._imported.provider?.fqn,
              id: this._imported.id,
              to: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
            },
          ]
        : undefined,
    };
  }

  public toHclTerraform(): any {
    const attributes = deepMerge(
      processDynamicAttributesForHcl(this.synthesizeHclAttributes()),
      keysToSnakeCase(this.terraformMetaArguments),
      {
        provisioner: this.provisioners?.map(({ type, ...props }) => ({
          [type]: {
            isBlock: true,
            type: "list",
            storageClassType: "object",
            value: keysToSnakeCase(props),
          },
        })),
      },
      this.rawOverrides,
    );

    attributes["//"] = {
      ...(attributes["//"] ?? {}),
      ...this.constructNodeMetadata,
    };

    const movedBlock = this._buildMovedBlock();
    return {
      resource: this._hasMoved
        ? undefined
        : {
            [this.terraformResourceType]: {
              [this.friendlyUniqueId]: attributes,
            },
          },
      moved: movedBlock
        ? [
            {
              to: {
                value: movedBlock.to,
                isBlock: false,
                type: "simple",
                storageClassType: "reference",
              },
              from: {
                value: movedBlock.from,
                isBlock: false,
                type: "simple",
                storageClassType: "reference",
              },
            },
          ]
        : undefined,
      import: this._imported
        ? [
            {
              to: {
                value: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
                type: "simple",
                storageClassType: "reference",
              },
              id: {
                value: this._imported.id,
                type: "simple",
                storageClassType: "string",
              },
              provider: this._imported.provider
                ? {
                    value: this._imported.provider.fqn,
                    type: "simple",
                    storageClassType: "reference",
                  }
                : undefined,
            },
          ]
        : undefined,
    };
  }

  public toMetadata(): any {
    return {
      overrides: Object.keys(this.rawOverrides).length
        ? {
            [this.terraformResourceType]: Object.keys(this.rawOverrides),
          }
        : undefined,
      imports: this._imported
        ? {
            [this.terraformResourceType]: [this.friendlyUniqueId],
          }
        : undefined,
      moved:
        this._movedByTarget || this._movedById
          ? {
              [this.terraformResourceType]: [this.friendlyUniqueId],
            }
          : undefined,
    };
  }

  public interpolationForAttribute(terraformAttribute: string) {
    return ref(
      `${this.terraformResourceType}.${this.friendlyUniqueId}${
        this.forEach ? ".*" : ""
      }.${terraformAttribute}`,
      this.cdktfStack,
    );
  }

  /**
   * Address of one instance of this resource when it was created with `forEach`
   * or `count`, usable wherever an `fqn` is, e.g. to reach an attribute of that
   * instance with `Fn.lookupNested(res.instanceFqn("key"), ["attr"])`, which
   * renders `type.id["key"].attr`. `Fn.lookupNested(res.fqn, ["key", "attr"])`
   * would render `type.id.key.attr`, which Terraform rejects for `for_each`.
   *
   * @param key the `for_each` key (string) or `count` index (number); may be a
   * token, in which case it renders as `type.id[<expression>]`
   *
   * @experimental
   */
  public instanceFqn(key: string | number): string {
    return Token.asString(indexAccess(this, key));
  }

  public importFrom(id: string, provider?: TerraformProvider) {
    if (!this._imported) {
      this.node.addValidation(
        new ValidateFeatureTargetSupport(this, "The import block", {
          terraform: ">=1.5.0",
          opentofu: ">=1.6.0",
        }),
      );
    }
    this._imported = { id, provider };
  }

  private _getResourceTarget(moveTarget: string) {
    return TerraformStack.of(this).moveTargets.getResourceByTarget(moveTarget);
  }

  private _addResourceTarget(moveTarget: string) {
    return TerraformStack.of(this).moveTargets.addResourceTarget(
      this,
      moveTarget,
    );
  }

  private _buildMovedBlockByTarget(
    movedTarget: TerraformResourceMoveByTarget,
  ): { to: string; from: string } {
    const { moveTarget, index } = movedTarget;
    const resourceToMoveTo = this._getResourceTarget(moveTarget);
    if (this.terraformResourceType !== resourceToMoveTo.terraformResourceType) {
      throw movedToResourceOfDifferentType(
        moveTarget,
        this.terraformResourceType,
        resourceToMoveTo.terraformResourceType,
      );
    }
    const to =
      index !== undefined
        ? typeof index === "string"
          ? `${this.terraformResourceType}.${resourceToMoveTo.friendlyUniqueId}["${index}"]`
          : `${this.terraformResourceType}.${resourceToMoveTo.friendlyUniqueId}[${index}]`
        : `${this.terraformResourceType}.${resourceToMoveTo.friendlyUniqueId}`;
    const from = `${this.terraformResourceType}.${this.friendlyUniqueId}`;
    return { to, from };
  }

  private _buildMovedBlock(): { to: string; from: string } | undefined {
    if (this._movedByTarget && this._movedById) {
      throw resourceGivenTwoMoveOperationsByTargetAndId(
        this.node.id,
        this._movedByTarget.moveTarget,
        { to: this._movedById.to, from: this._movedById.from },
      );
    } else if (this._movedByTarget) {
      const movedBlockByTarget = this._buildMovedBlockByTarget(
        this._movedByTarget,
      );
      return { to: movedBlockByTarget.to, from: movedBlockByTarget.from };
    } else if (this._movedById) {
      return { to: this._movedById.to, from: this._movedById.from };
    } else {
      return undefined;
    }
  }

  /**
   * Moves this resource to the target resource given by moveTarget.
   * @param moveTarget The previously set user defined string set by .addMoveTarget() corresponding to the resource to move to.
   * @param index Optional The index corresponding to the key the resource is to appear in the foreach of a resource to move to
   */
  public moveTo(moveTarget: string, index?: string | number) {
    if (this._movedByTarget) {
      throw resourceGivenTwoMoveOperationsByTarget(
        this.friendlyUniqueId,
        this._movedByTarget.moveTarget,
        moveTarget,
      );
    }
    this._movedByTarget = { moveTarget, index };
    this._hasMoved = true;
  }

  /**
   * Adds a user defined moveTarget string to this resource to be later used in .moveTo(moveTarget) to resolve the location of the move.
   * @param moveTarget The string move target that will correspond to this resource
   */
  public addMoveTarget(moveTarget: string) {
    this._addResourceTarget(moveTarget);
  }

  /**
   * Moves this resource to the resource corresponding to "id"
   * @param id Full id of resource to move to, e.g. "aws_s3_bucket.example"
   */
  public moveToId(id: string) {
    if (this._movedById) {
      throw resourceGivenTwoMoveOperationsById(
        this.node.id,
        { to: this._movedById.from, from: this._movedById.to },
        {
          to: id,
          from: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
        },
      );
    }

    this._movedById = {
      to: id,
      from: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
    };
    this._hasMoved = true;
  }

  /**
   * Move the resource corresponding to "id" to this resource. Note that the resource being moved from must be marked as moved using its instance function.
   * @param id Full id of resource being moved from, e.g. "aws_s3_bucket.example"
   */
  public moveFromId(id: string) {
    if (this._movedById) {
      throw resourceGivenTwoMoveOperationsById(
        this.node.id,
        { to: this._movedById.from, from: this._movedById.to },
        {
          to: id,
          from: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
        },
      );
    }
    this._movedById = {
      to: `${this.terraformResourceType}.${this.friendlyUniqueId}`,
      from: id,
    };
  }
}

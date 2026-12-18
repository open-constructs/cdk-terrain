// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import { Token } from "./tokens";
import { TerraformElement } from "./terraform-element";
import { TerraformProvider } from "./terraform-provider";
import {
  TerraformProviderGeneratorMetadata,
  TerraformResourceConfig,
  TerraformResourceLifecycle,
  ITerraformResource,
  lifecycleToTerraform,
} from "./terraform-resource";
import {
  keysToSnakeCase,
  deepMerge,
  dependsOnToTerraform,
  processDynamicAttributes,
  processDynamicAttributesForHcl,
} from "./util";
import { ITerraformDependable } from "./terraform-dependable";
import { ref, dependable, indexAccess } from "./tfExpression";
import { IInterpolatingParent } from "./terraform-addressable";
import { ITerraformIterator } from "./terraform-iterator";
import { TerraformCount } from "./terraform-count";
import { ok as assert } from "assert";

const TERRAFORM_DATA_SOURCE_SYMBOL = Symbol.for("cdktf/TerraformDataSource");

/**
 * A Terraform data source (`data` block): reads information from a provider about infrastructure defined outside
 * this configuration, for use elsewhere in the stack.
 */
export class TerraformDataSource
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

  constructor(scope: Construct, id: string, config: TerraformResourceConfig) {
    super(scope, id, `data.${config.terraformResourceType}`);
    Object.defineProperty(this, TERRAFORM_DATA_SOURCE_SYMBOL, { value: true });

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
    // Terraform and OpenTofu reject `destroy` in a data block's lifecycle
    this.node.addValidation({
      validate: () =>
        this.lifecycle?.destroy === undefined
          ? []
          : [
              `lifecycle.destroy is only valid on managed resources ("resource" blocks), not on data sources. Remove it from this data source's lifecycle.`,
            ],
    });
  }

  public static isTerraformDataSource(x: any): x is TerraformDataSource {
    return (
      x !== null && typeof x === "object" && TERRAFORM_DATA_SOURCE_SYMBOL in x
    );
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
      `forEach and count are both set, but they are mutually exclusive. You can only use either of them. Check the data source at path: ${this.node.path}`,
    );

    return {
      dependsOn: dependsOnToTerraform(this.node.path, this.dependsOn),
      count: TerraformCount.isTerraformCount(this.count)
        ? this.count.toTerraform()
        : this.count,
      provider: this.provider?.fqn,
      lifecycle: lifecycleToTerraform(this.lifecycle),
      forEach: this.forEach?._getForEachExpression(),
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
   * Adds this resource to the terraform JSON output.
   */
  public toHclTerraform(): any {
    const attributes = deepMerge(
      processDynamicAttributesForHcl(this.synthesizeHclAttributes()),
      keysToSnakeCase(this.terraformMetaArguments),
      this.rawOverrides,
    );

    attributes["//"] = this.constructNodeMetadata;

    return {
      data: {
        [this.terraformResourceType]: {
          [this.friendlyUniqueId]: attributes,
        },
      },
    };
  }

  /**
   * Adds this resource to the terraform JSON output.
   */
  public toTerraform(): any {
    const attributes = deepMerge(
      processDynamicAttributes(this.synthesizeAttributes()),
      keysToSnakeCase(this.terraformMetaArguments),
      this.rawOverrides,
    );

    attributes["//"] = this.constructNodeMetadata;

    return {
      data: {
        [this.terraformResourceType]: {
          [this.friendlyUniqueId]: attributes,
        },
      },
    };
  }
  public toMetadata(): any {
    if (!Object.keys(this.rawOverrides).length) {
      return {};
    }

    return {
      overrides: {
        [this.terraformResourceType]: Object.keys(this.rawOverrides),
      },
    };
  }

  public interpolationForAttribute(terraformAttribute: string) {
    return ref(
      () =>
        `data.${this.terraformResourceType}.${this.friendlyUniqueId}${
          this.forEach ? ".*" : ""
        }.${terraformAttribute}`,
      this.cdktfStack,
      this,
    );
  }

  /**
   * Address of one instance of this data source when it was created with `forEach`
   * or `count`, usable wherever an `fqn` is, e.g. to reach an attribute of that
   * instance with `Fn.lookupNested(res.instanceFqn("key"), ["attr"])`, which
   * renders `data.type.id["key"].attr`. `Fn.lookupNested(res.fqn, ["key", "attr"])`
   * would render `data.type.id.key.attr`, which Terraform rejects for `for_each`.
   *
   * @param key the `for_each` key (string) or `count` index (number); may be a
   * token, in which case it renders as `data.type.id[<expression>]`
   *
   * @experimental
   */
  public instanceFqn(key: string | number): string {
    return Token.asString(indexAccess(this, key));
  }
}

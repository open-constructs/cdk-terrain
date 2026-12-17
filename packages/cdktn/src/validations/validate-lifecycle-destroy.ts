// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IConstruct } from "constructs";
import { ValidateFeatureTargetSupport } from "./target-versions";

/**
 * First releases where `destroy` in a resource's `lifecycle` block works
 * through replacement. The argument arrived in Terraform 1.16.0
 * (hashicorp/terraform#38784) and OpenTofu 1.12.0 (opentofu/opentofu#3409),
 * but the releases before these floors fail to plan a replacement.
 */
const LIFECYCLE_DESTROY_SUPPORT = {
  terraform: ">=1.16.3",
  opentofu: ">=1.12.4",
};

/**
 * Checks a resource's `lifecycle { destroy = false }` against the project's
 * declared `targetVersions`. Only `destroy = false` is a feature use: `true`
 * is the default of both tools. `forgetsOnDestroy` is read at validation time
 * because `lifecycle` and overrides can change after the resource is built.
 */
export class ValidateLifecycleDestroyTargetSupport extends ValidateFeatureTargetSupport {
  constructor(
    scope: IConstruct,
    private readonly forgetsOnDestroy: () => boolean,
  ) {
    super(
      scope,
      "The lifecycle destroy argument",
      LIFECYCLE_DESTROY_SUPPORT,
      `It is available in terraform ${LIFECYCLE_DESTROY_SUPPORT.terraform} and opentofu ${LIFECYCLE_DESTROY_SUPPORT.opentofu}. Earlier releases that accept the argument fail to plan a replacement: Terraform 1.16.0 to 1.16.2 with create_before_destroy (hashicorp/terraform#39088), OpenTofu 1.12.0 to 1.12.3 with a saved plan (opentofu/opentofu#4324).`,
    );
  }

  public validate(): string[] {
    return this.forgetsOnDestroy() ? super.validate() : [];
  }
}

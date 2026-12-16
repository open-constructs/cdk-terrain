// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IConstruct } from "constructs";
import * as semver from "semver";
import { Annotations } from "../annotations";
import {
  resolveTargetVersions,
  ValidateFeatureTargetSupport,
} from "./target-versions";

/**
 * First releases that accept `destroy` in a resource's `lifecycle` block:
 * Terraform 1.16.0 (hashicorp/terraform#38784), OpenTofu 1.12.0
 * (opentofu/opentofu#3409).
 */
const LIFECYCLE_DESTROY_SUPPORT = {
  terraform: ">=1.16.0",
  opentofu: ">=1.12.0",
};

/**
 * OpenTofu releases that accept the argument but fail `tofu plan -out` when
 * such a resource is replaced (opentofu/opentofu#4324, fixed in 1.12.4).
 */
const OPENTOFU_SAVED_PLAN_BUG = ">=1.12.0 <1.12.4";

/**
 * Checks a resource's `lifecycle { destroy = false }` against the project's
 * declared `targetVersions`. Only `destroy = false` is a feature use: `true`
 * is the default of both tools. `forgetsOnDestroy` is read at validation time
 * because `lifecycle` and overrides can change after the resource is built.
 *
 * When the targets are supported but include OpenTofu 1.12.0 to 1.12.3, it
 * adds a warning instead of an error.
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
      `It is available in terraform ${LIFECYCLE_DESTROY_SUPPORT.terraform} and opentofu ${LIFECYCLE_DESTROY_SUPPORT.opentofu}.`,
    );
  }

  public validate(): string[] {
    if (!this.forgetsOnDestroy()) {
      return [];
    }

    const errors = super.validate();
    const opentofu = resolveTargetVersions(this.scope).targets?.opentofu;
    if (
      errors.length === 0 &&
      opentofu !== undefined &&
      semver.intersects(opentofu, OPENTOFU_SAVED_PLAN_BUG)
    ) {
      const warning = `The project targets opentofu ${opentofu}, which includes OpenTofu 1.12.0 to 1.12.3: those releases fail "tofu plan -out" when a resource with lifecycle destroy = false is replaced (opentofu/opentofu#4324). Declare targetVersions.opentofu ">=1.12.4" if you save plans.`;
      // validations run on every synth of the same tree
      if (!this.scope.node.metadata.some((entry) => entry.data === warning)) {
        Annotations.of(this.scope).addWarning(warning);
      }
    }
    return errors;
  }
}

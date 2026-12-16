// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "node:fs";
import * as path from "node:path";
import {
  AnnotationMetadataEntryType,
  DataResource,
  Manifest,
  TerraformStack,
  Testing,
} from "../src";
import { TerraformTargetVersions } from "../src/validations/target-versions";
import { TestDataSource } from "./helper/data-source";
import { TestProvider } from "./helper";

const stackTargeting = (targetVersions?: TerraformTargetVersions) =>
  new TerraformStack(
    Testing.app({ context: targetVersions && { targetVersions } }),
    "test",
  );

const supported = { terraform: ">=1.16.0", opentofu: ">=1.12.4" };

const warnings = (outdir: string): string[] =>
  JSON.parse(fs.readFileSync(path.join(outdir, Manifest.fileName), "utf-8"))
    .stacks.test.annotations.filter(
      (annotation: { level: string }) =>
        annotation.level === AnnotationMetadataEntryType.WARN,
    )
    .map((annotation: { message: string }) => annotation.message);

test("renders destroy = false in the resource's lifecycle block", () => {
  const stack = stackTargeting(supported);
  new DataResource(stack, "kept", {
    lifecycle: { destroy: false, preventDestroy: false },
  });

  const json = JSON.parse(Testing.synth(stack, true));
  expect(json.resource.terraform_data.kept.lifecycle).toEqual({
    destroy: false,
    prevent_destroy: false,
  });
  expect(Testing.synthHcl(stack, true)).toContain(
    "lifecycle {\n  destroy = false\n  prevent_destroy = false\n}",
  );
});

test.each<[string, TerraformTargetVersions | undefined, string[]]>([
  [
    "a Terraform range below 1.16.0",
    { terraform: ">=1.15.0" },
    [
      "The lifecycle destroy argument requires terraform >=1.16.0, but the project targets terraform >=1.15.0. It is available in terraform >=1.16.0 and opentofu >=1.12.0.",
    ],
  ],
  [
    "an OpenTofu range below 1.12.0",
    { terraform: ">=1.16.0", opentofu: ">=1.11.0" },
    [
      "The lifecycle destroy argument requires opentofu >=1.12.0, but the project targets opentofu >=1.11.0. It is available in terraform >=1.16.0 and opentofu >=1.12.0.",
    ],
  ],
  [
    "no targetVersions (every release of both products)",
    undefined,
    [
      "The lifecycle destroy argument requires terraform >=1.16.0, but the project targets terraform >=1.5.7.",
      "The lifecycle destroy argument requires opentofu >=1.12.0, but the project targets opentofu >=1.6.0.",
    ],
  ],
])("destroy = false fails synth for %s", (_, targets, messages) => {
  const stack = stackTargeting(targets);
  const resource = new DataResource(stack, "kept", {});
  // set after construction, as constructs that apply a retain policy do
  resource.lifecycle = { destroy: false };

  let error: Error | undefined;
  try {
    Testing.synth(stack, true);
  } catch (e) {
    error = e as Error;
  }
  for (const message of messages) {
    expect(error?.message).toContain(`[test/kept] ${message}`);
  }
});

test("destroy = false set through addOverride is validated too", () => {
  const stack = stackTargeting({ terraform: ">=1.15.0" });
  new DataResource(stack, "kept", {}).addOverride("lifecycle.destroy", false);

  expect(() => Testing.synth(stack, true)).toThrow(
    "The lifecycle destroy argument requires terraform >=1.16.0, but the project targets terraform >=1.15.0.",
  );
});

test("supported targets synthesize without errors or warnings", () => {
  const stack = stackTargeting(supported);
  new DataResource(stack, "kept", {
    lifecycle: { destroy: false },
  });

  expect(warnings(Testing.fullSynth(stack))).toEqual([]);
});

test("destroy = true is the default and is not checked against targetVersions", () => {
  const stack = stackTargeting();
  new DataResource(stack, "deleted", {
    lifecycle: { destroy: true },
  });

  expect(
    JSON.parse(Testing.synth(stack, true)).resource.terraform_data.deleted
      .lifecycle,
  ).toEqual({ destroy: true });
});

test("warns once, however often it's synthesized, when targets include OpenTofu 1.12.0 to 1.12.3", () => {
  const stack = stackTargeting({ opentofu: ">=1.12.0" });
  new DataResource(stack, "kept", {
    lifecycle: { destroy: false },
  });

  Testing.fullSynth(stack);
  expect(warnings(Testing.fullSynth(stack))).toEqual([
    'The project targets opentofu >=1.12.0, which includes OpenTofu 1.12.0 to 1.12.3: those releases fail "tofu plan -out" when a resource with lifecycle destroy = false is replaced (opentofu/opentofu#4324). Declare targetVersions.opentofu ">=1.12.4" if you save plans.',
  ]);
});

test.each([true, false])(
  "a data source with lifecycle destroy = %s fails synth",
  (destroy) => {
    const stack = stackTargeting(supported);
    new TestProvider(stack, "provider", {});
    new TestDataSource(stack, "lookup", {
      name: "foo",
      lifecycle: { destroy },
    });

    expect(() => Testing.synth(stack, true)).toThrow(
      '[test/lookup] lifecycle.destroy is only valid on managed resources ("resource" blocks), not on data sources.',
    );
  },
);

// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import {
  ITerraformDependable,
  Lazy,
  TerraformHclModule,
  TerraformStack,
  Testing,
} from "../src";
import { TerraformEphemeralResource } from "../src/terraform-ephemeral-resource";
import { TestProvider, TestResource } from "./helper";
import { TestDataSource } from "./helper/data-source";

interface DependsOnElement extends ITerraformDependable, Construct {
  dependsOn?: string[];
  addDependsOn(dependable: ITerraformDependable): void;
}

// [name, factory, path of depends_on in the synthesized JSON]
const elements: Array<
  [string, (scope: Construct) => DependsOnElement, (json: any) => any]
> = [
  [
    "resource",
    (scope) => new TestResource(scope, "el", { name: "x" }),
    (json) => json.resource.test_resource.el.depends_on,
  ],
  [
    "data source",
    (scope) => new TestDataSource(scope, "el", { name: "x" }),
    (json) => json.data.test_data_source.el.depends_on,
  ],
  [
    "ephemeral resource",
    (scope) =>
      new TerraformEphemeralResource(scope, "el", {
        terraformResourceType: "test_ephemeral",
      }),
    (json) => json.ephemeral.test_ephemeral.el.depends_on,
  ],
  [
    "module",
    (scope) =>
      new TerraformHclModule(scope, "el", {
        source: "terraform-aws-modules/x",
      }),
    (json) => json.module.el.depends_on,
  ],
];

function setup() {
  const stack = new TerraformStack(Testing.app(), "test");
  new TestProvider(stack, "provider", {});
  const first = new TestResource(stack, "first", { name: "a" });
  const second = new TestResource(stack, "second", { name: "b" });
  return { stack, first, second };
}

describe.each(elements)("dependsOn on a %s", (_, create, dependsOnOf) => {
  it("rejects a construct assigned to the string-typed property with an error naming addDependsOn", () => {
    const { stack, first } = setup();
    const el = create(stack);
    el.dependsOn = [first as any];

    expect(() => Testing.synth(stack)).toThrow(
      /test\/el.*dependsOn.*addDependsOn/s,
    );
  });

  it("resolves a token entry to its address", () => {
    const { stack } = setup();
    const el = create(stack);
    el.dependsOn = [
      Lazy.anyValue({ produce: () => "test_resource.first" }) as any,
    ];

    expect(dependsOnOf(JSON.parse(Testing.synth(stack)))).toEqual([
      "test_resource.first",
    ]);
  });

  it("adds dependencies with addDependsOn after the existing dependsOn entries", () => {
    const { stack, first, second } = setup();
    const el = create(stack);
    el.dependsOn = ["test_resource.manual"];
    el.addDependsOn(first);
    el.addDependsOn(second);

    expect(dependsOnOf(JSON.parse(Testing.synth(stack)))).toEqual([
      "test_resource.manual",
      "test_resource.first",
      "test_resource.second",
    ]);
  });
});

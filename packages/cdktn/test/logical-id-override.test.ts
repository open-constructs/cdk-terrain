// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import {
  Testing,
  TerraformStack,
  TerraformIterator,
  TerraformLocal,
} from "../src";
import { Construct } from "constructs";
import { TerraformOutput } from "../src/terraform-output";
import { TestProvider, TestResource } from "./helper";
import { TestDataSource } from "./helper/data-source";

function setup() {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");
  new TestProvider(stack, "provider", {});
  return { app, stack };
}

describe("logical id override after a reference was taken", () => {
  test("applies to a reference from getStringAttribute", () => {
    const { stack } = setup();
    const a = new TestResource(stack, "a", { name: "foo" });
    new TestResource(stack, "b", { name: a.getStringAttribute("id") });
    a.overrideLogicalId("renamed");

    const res = JSON.parse(Testing.synth(stack));
    expect(res.resource.test_resource.renamed).toEqual({ name: "foo" });
    expect(res.resource.test_resource.a).toBeUndefined();
    expect(res.resource.test_resource.b.name).toEqual(
      "${test_resource.renamed.id}",
    );
  });

  test("applies to a reference from fqn and to data sources", () => {
    const { stack } = setup();
    const a = new TestResource(stack, "a", { name: "foo" });
    const d = new TestDataSource(stack, "d", { name: "bar" });
    new TestResource(stack, "b", {
      name: d.getStringAttribute("id"),
      tags: { fqn: a.fqn },
    });
    a.overrideLogicalId("renamed");
    d.overrideLogicalId("renamed-data");

    const res = JSON.parse(Testing.synth(stack));
    expect(res.resource.test_resource.b).toEqual({
      name: "${data.test_data_source.renamed-data.id}",
      tags: { fqn: "${test_resource.renamed}" },
    });
  });

  test("applies to a local", () => {
    const { stack } = setup();
    const local = new TerraformLocal(stack, "l", "x");
    new TestResource(stack, "b", { name: local.asString });
    local.overrideLogicalId("renamed");

    const res = JSON.parse(Testing.synth(stack));
    expect(res.locals.renamed).toEqual("x");
    expect(res.resource.test_resource.b.name).toEqual("${local.renamed}");
  });

  test("forEach set after a reference is honoured", () => {
    const { stack } = setup();
    const a = new TestResource(stack, "a", { name: "foo" });
    new TestResource(stack, "b", { name: a.getStringAttribute("id") });
    a.forEach = TerraformIterator.fromList(["x", "y"]);

    const res = JSON.parse(Testing.synth(stack));
    expect(res.resource.test_resource.b.name).toEqual(
      "${test_resource.a.*.id}",
    );
  });

  test("moveTo and importFrom use the overridden id", () => {
    const { stack } = setup();
    const from = new TestResource(stack, "from", { name: "foo" });
    from.getStringAttribute("id");
    from.overrideLogicalId("renamed-from");
    from.moveTo("target");
    const target = new TestResource(stack, "target-res", { name: "bar" });
    target.addMoveTarget("target");
    target.getStringAttribute("id");
    target.overrideLogicalId("renamed-target");
    const imported = new TestResource(stack, "imp", { name: "baz" });
    imported.getStringAttribute("id");
    imported.overrideLogicalId("renamed-imp");
    imported.importFrom("some-id");

    const res = JSON.parse(Testing.synth(stack));
    expect(res.moved[0]).toEqual({
      from: "test_resource.renamed-from",
      to: "test_resource.renamed-target",
    });
    expect(res.import).toEqual([
      expect.objectContaining({
        to: "test_resource.renamed-imp",
        id: "some-id",
      }),
    ]);
  });

  test("TerraformOutput staticId set after the id was read", () => {
    const { stack } = setup();
    const out = new TerraformOutput(new Construct(stack, "nested"), "my-out", {
      value: "x",
    });
    const before = out.friendlyUniqueId;
    expect(before).not.toBe("my-out");
    out.staticId = true;

    expect(Object.keys(JSON.parse(Testing.synth(stack)).output)).toEqual([
      "my-out",
    ]);
  });

  test("a reference to a resource in another stack renders the late id and wires remote state", () => {
    const app = Testing.app();
    const origin = new TerraformStack(app, "origin");
    const target = new TerraformStack(app, "target");
    new TestProvider(origin, "provider", {});
    new TestProvider(target, "provider", {});
    const a = new TestResource(origin, "a", { name: "foo" });
    new TestResource(target, "b", { name: a.getStringAttribute("id") });
    a.overrideLogicalId("late_name");

    app.synth();
    const o = JSON.parse(Testing.synth(origin));
    const t = JSON.parse(Testing.synth(target));
    expect(o.resource.test_resource.late_name).toBeDefined();
    expect(
      o.output["cross-stack-output-test_resourcelate_nameid"].value,
    ).toEqual("${test_resource.late_name.id}");
    expect(t.resource.test_resource.b.name).toEqual(
      "${data.terraform_remote_state.cross-stack-reference-input-origin.outputs.cross-stack-output-test_resourcelate_nameid}",
    );
  });
});

describe("logical id lock", () => {
  test("a cross-stack reference locks the id and later overrides name the consumer", () => {
    const app = Testing.app();
    const origin = new TerraformStack(app, "origin");
    const target = new TerraformStack(app, "target");
    new TestProvider(origin, "provider", {});
    new TestProvider(target, "provider", {});
    const a = new TestResource(origin, "a", { name: "foo" });
    new TestResource(target, "b", { name: a.getStringAttribute("id") });
    app.synth();

    expect(() => a.overrideLogicalId("too-late")).toThrow(
      /override the logical id of origin\/a: its logical id was already consumed by a cross-stack reference/,
    );
    expect(() => a.resetOverrideLogicalId()).toThrow(/cross-stack reference/);
  });

  test("references that stay inside one stack never lock", () => {
    const { stack } = setup();
    const a = new TestResource(stack, "a", { name: "foo" });
    new TestResource(stack, "b", { name: a.getStringAttribute("id") });
    Testing.synth(stack);
    a.overrideLogicalId("still-fine");
    expect(
      JSON.parse(Testing.synth(stack)).resource.test_resource.b.name,
    ).toEqual("${test_resource.still-fine.id}");
  });
});

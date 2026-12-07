// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import {
  App,
  Fn,
  TerraformIterator,
  TerraformOutput,
  TerraformStack,
  Testing,
  TerraformVariable,
  Lazy,
} from "../src";
import { TestProvider, TestResource } from "./helper";
import { TestDataSource } from "./helper/data-source";
import { setupJest } from "../src/testing/adapters/jest";
setupJest();

const synthOutput = (
  build: (stack: TerraformStack, res: TestResource) => any,
  resourceConfig: object = {},
) => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "stack");
  new TestProvider(stack, "provider", {});
  const res = new TestResource(stack, "res", { name: "x", ...resourceConfig });
  new TerraformOutput(stack, "out", { value: build(stack, res) });
  return JSON.parse(Testing.synth(stack)).output.out.value;
};

describe("instanceFqn", () => {
  const forEach = TerraformIterator.fromList(["a", "b"]);

  it("addresses a for_each instance with a string key in bracket form", () => {
    expect(
      synthOutput((_, res) => Fn.lookupNested(res.instanceFqn("k"), ["attr"]), {
        forEach,
      }),
    ).toEqual('${test_resource.res["k"].attr}');
  });

  it("addresses a count instance with a numeric index", () => {
    expect(
      synthOutput((_, res) => Fn.lookupNested(res.instanceFqn(0), ["attr"]), {
        count: 2,
      }),
    ).toEqual("${test_resource.res[0].attr}");
  });

  it("escapes quotes and template sequences in string keys", () => {
    expect(
      synthOutput((_, res) => res.instanceFqn('a"b${c}'), { forEach }),
    ).toMatchInlineSnapshot(`"\${test_resource.res["a\\"b$\${c}"]}"`);
  });

  it("accepts a token key", () => {
    expect(
      synthOutput(
        (stack, res) =>
          Fn.lookupNested(
            res.instanceFqn(
              new TerraformVariable(stack, "k", { type: "string" }).stringValue,
            ),
            ["attr"],
          ),
        { forEach },
      ),
    ).toEqual("${test_resource.res[var.k].attr}");
  });

  it("quotes a token key that resolves to a plain string", () => {
    expect(
      synthOutput(
        (_, res) =>
          Fn.lookupNested(
            res.instanceFqn(Lazy.stringValue({ produce: () => "k" })),
            ["attr"],
          ),
        { forEach },
      ),
    ).toEqual('${test_resource.res["k"].attr}');
  });

  it("keeps interpolations when a token key is embedded in a string", () => {
    expect(
      synthOutput(
        (stack, res) =>
          res.instanceFqn(
            `pre-${new TerraformVariable(stack, "k", { type: "string" }).stringValue}`,
          ),
        { forEach },
      ),
    ).toEqual('${test_resource.res["pre-${var.k}"]}');
  });

  it("escapes a literal ${ next to a token in a key", () => {
    expect(
      synthOutput(
        (stack, res) =>
          res.instanceFqn(
            `d\${x}${new TerraformVariable(stack, "k", { type: "string" }).stringValue}`,
          ),
        { forEach },
      ),
    ).toEqual('${test_resource.res["d$${x}${var.k}"]}');
  });

  it("keeps inner quotes of embedded interpolations unescaped", () => {
    expect(
      synthOutput(
        (stack, res) =>
          res.instanceFqn(
            `pre-${Fn.lookup(new TerraformVariable(stack, "m", { type: "map(string)" }).value, "k", "d")}`,
          ),
        { forEach },
      ),
    ).toEqual('${test_resource.res["pre-${lookup(var.m, "k", "d")}"]}');
  });

  it("works on its own and on data sources", () => {
    expect(synthOutput((_, res) => res.instanceFqn("k"), { forEach })).toEqual(
      '${test_resource.res["k"]}',
    );
    const app = Testing.app();
    const stack = new TerraformStack(app, "stack");
    new TestProvider(stack, "provider", {});
    const ds = new TestDataSource(stack, "ds", { name: "x", forEach });
    new TerraformOutput(stack, "out", { value: ds.instanceFqn("k") });
    expect(JSON.parse(Testing.synth(stack)).output.out.value).toEqual(
      '${data.test_data_source.ds["k"]}',
    );
  });

  it("rewrites cross stack references to an instance", () => {
    const app = Testing.stubVersion(
      new App({ stackTraces: false, skipValidation: true }),
    );
    const origin = new TerraformStack(app, "origin");
    const target = new TerraformStack(app, "target");
    const res = new TestResource(origin, "res", { name: "x", forEach });
    new TerraformOutput(target, "out", {
      value: Fn.lookupNested(res.instanceFqn("k"), ["attr"]),
    });
    app.synth();
    const out = JSON.parse(
      require("fs").readFileSync(
        require("path").join(app.outdir, "stacks/target/cdk.tf.json"),
        "utf8",
      ),
    ).output.out.value;
    expect(out).toMatch(
      /^\$\{data\.terraform_remote_state\.[^}]*\.outputs\.[^}]*test_resourceres\["k"\]\.attr\}$/,
    );
  });
});

describe("moveTo", () => {
  it("renders index 0 of a count target", () => {
    const app = Testing.app();
    const stack = new TerraformStack(app, "stack");
    new TestProvider(stack, "provider", {});
    const from = new TestResource(stack, "from", { name: "x" });
    const to = new TestResource(stack, "to", { name: "x", count: 1 });
    to.addMoveTarget("t");
    from.moveTo("t", 0);
    expect(JSON.parse(Testing.synth(stack)).moved).toEqual([
      { from: "test_resource.from", to: "test_resource.to[0]" },
    ]);
  });
});

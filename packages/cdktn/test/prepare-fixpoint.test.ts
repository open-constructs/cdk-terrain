// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import fs = require("fs");
import path = require("path");
import { App, TerraformStack, TerraformElement, Testing } from "../src";
import { TestResource } from "./helper";
import { setupJest } from "../src/testing/adapters/jest";
import { createTmpHelper } from "./helper/tmp";
setupJest();

const tmp = createTmpHelper();

/**
 * Creates its children from toTerraform(), idempotently, the way ports of
 * aws-cdk constructs (e.g. a Policy that fans out per principal) do.
 */
class FanOut extends TerraformElement {
  public calls = 0;
  constructor(
    scope: Construct,
    id: string,
    private readonly create: (self: FanOut, calls: number) => void,
  ) {
    super(scope, id);
  }
  public toTerraform(): any {
    this.create(this, this.calls++);
    return {};
  }
}

const readStack = (app: App, name: string) =>
  JSON.parse(
    fs.readFileSync(
      path.join(app.outdir, "stacks", name, "cdk.tf.json"),
      "utf8",
    ),
  );

describe("elements created while a stack is prepared", () => {
  it("get their own preparing resolve, so cross stack references in them are rewritten", () => {
    const app = Testing.stubVersion(
      new App({
        stackTraces: false,
        skipValidation: true,
        outdir: tmp("prepare-fixpoint."),
      }),
    );
    const origin = new TerraformStack(app, "Origin");
    const target = new TerraformStack(app, "Target");
    const source = new TestResource(origin, "Source", { name: "src" });

    new FanOut(target, "FanOut", (self) => {
      if (!self.node.tryFindChild("Child")) {
        new TestResource(self, "Child", { name: source.stringValue });
      }
    });
    app.synth();

    const child = Object.values<any>(
      readStack(app, "Target").resource.test_resource,
    );
    expect(child).toHaveLength(1);
    expect(child[0].name).toMatch(/^\$\{data\.terraform_remote_state\./);
    expect(Object.keys(readStack(app, "Origin").output)).toHaveLength(1);
  });

  it("are rendered even when they are first created by the final render", () => {
    const app = Testing.stubVersion(
      new App({
        stackTraces: false,
        skipValidation: true,
        outdir: tmp("prepare-fixpoint."),
      }),
    );
    const stack = new TerraformStack(app, "Stack");
    // Only creates its child on the second toTerraform() call, which is the
    // final render when the preparing pass already ran once.
    new FanOut(stack, "FanOut", (self, calls) => {
      if (calls >= 1 && !self.node.tryFindChild("Late")) {
        new TestResource(self, "Late", { name: "late" });
      }
    });
    app.synth();

    expect(
      Object.keys(readStack(app, "Stack").resource.test_resource),
    ).toHaveLength(1);
  });

  it.each([
    ["before", true],
    ["after", false],
  ])(
    "reach an already prepared stack declared %s the stack that creates them",
    (_name, aFirst) => {
      const app = Testing.stubVersion(
        new App({
          stackTraces: false,
          skipValidation: true,
          outdir: tmp("prepare-fixpoint."),
        }),
      );
      const mk = (id: string) => new TerraformStack(app, id);
      let a: TerraformStack, b: TerraformStack;
      if (aFirst) {
        a = mk("A");
        b = mk("B");
      } else {
        b = mk("B");
        a = mk("A");
      }
      const bRes = new TestResource(b, "BRes", { name: "b" });
      // Creates an element in the other, possibly already prepared, stack.
      new FanOut(b, "Grant", () => {
        if (!a.node.tryFindChild("Created")) {
          new TestResource(a, "Created", { name: bRes.stringValue });
        }
      });
      app.synth();

      const created = Object.values<any>(
        readStack(app, "A").resource.test_resource,
      )[0];
      expect(created.name).toMatch(/^\$\{data\.terraform_remote_state\./);
      expect(JSON.stringify(readStack(app, "A"))).not.toContain(
        "${test_resource.",
      );
    },
  );

  it("counts the pass cap per round, so more than 100 valid stacks synthesize", () => {
    const app = Testing.stubVersion(
      new App({
        stackTraces: false,
        skipValidation: true,
        outdir: tmp("prepare-fixpoint."),
      }),
    );
    for (let i = 0; i < 101; i++) {
      const origin = new TerraformStack(app, `o${i}`);
      const consumer = new TerraformStack(app, `c${i}`);
      new TestResource(consumer, "r", {
        name: new TestResource(origin, "r", { name: "x" }).stringValue,
      });
    }
    app.synth();
    expect(readStack(app, "c100").resource.test_resource.r.name).toMatch(
      /^\$\{data\.terraform_remote_state\./,
    );
  });

  it("fail with a clear error when creation never converges", () => {
    const app = Testing.stubVersion(
      new App({
        stackTraces: false,
        skipValidation: true,
        outdir: tmp("prepare-fixpoint."),
      }),
    );
    const stack = new TerraformStack(app, "Stack");
    let n = 0;
    const grow = (parent: Construct) =>
      new FanOut(parent, `Gen${n++}`, (self) => {
        if (self.node.children.length === 0) grow(self);
      });
    grow(stack);

    expect(() => app.synth()).toThrow(
      /still created new elements after 100 passes/,
    );
  });
});

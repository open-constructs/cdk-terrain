// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import * as fs from "fs";
import * as path from "path";
import {
  Aspects,
  HostedSynthesis,
  MigrateIds,
  TerraformElement,
  TerraformModule,
  TerraformStack,
  Annotations,
} from "../src";
import { version } from "../package.json";
import { TestProvider, TestResource } from "./helper";
import { createTmpHelper } from "./helper/tmp";

const tmp = createTmpHelper();

/** A tree root and a host that know nothing about cdktn, like an aws-cdk App and Stack. */
class ForeignRoot extends Construct {
  constructor() {
    super(undefined as any, "");
  }
}

/** A hosted stack under a new host in `root`, with its provider. */
function hosted(root: Construct, hostId: string, stackId: string) {
  const host = new Construct(root, hostId);
  const stack = TerraformStack.attachToHost(
    host,
    new TerraformStack(host, stackId),
  );
  new TestProvider(stack, "provider", {});
  return { host, stack };
}

const readStack = (outdir: string, id: string) =>
  JSON.parse(
    fs.readFileSync(path.join(outdir, "stacks", id, "cdk.tf.json"), "utf8"),
  );

/**
 * Creates its children from toTerraform(), idempotently, the way ports of
 * aws-cdk constructs do.
 */
class FanOut extends TerraformElement {
  constructor(
    scope: Construct,
    id: string,
    private readonly create: (self: FanOut) => void,
  ) {
    super(scope, id);
  }
  public toTerraform(): any {
    this.create(this);
    return {};
  }
}

describe("HostedSynthesis", () => {
  test("synthesizes hosted stacks without an App and writes the manifest", () => {
    const root = new ForeignRoot();
    const one = hosted(root, "HostOne", "One");
    const two = hosted(root, "HostTwo", "Two");
    const a = new TestResource(one.stack, "a", { name: "a" });
    new TestResource(new Construct(two.host, "S"), "b", { name: "b" });
    const outdir = path.join(tmp("hosted-synthesis."), "nested", "out");

    const manifest = HostedSynthesis.synth([one.stack, two.stack], { outdir });

    expect(
      readStack(outdir, "One").resource.test_resource[a.friendlyUniqueId].name,
    ).toEqual("a");
    expect(
      Object.values<any>(readStack(outdir, "Two").resource.test_resource).map(
        (r) => r.name,
      ),
    ).toEqual(["b"]);
    const onDisk = JSON.parse(
      fs.readFileSync(path.join(outdir, "manifest.json"), "utf8"),
    );
    expect(onDisk).toEqual(
      JSON.parse(JSON.stringify(manifest.buildManifest())),
    );
    expect(onDisk.version).toEqual(version);
    expect(Object.keys(onDisk.stacks)).toEqual(["One", "Two"]);
    expect(onDisk.stacks.Two).toMatchObject({
      constructPath: "HostTwo/Two",
      synthesizedStackPath: "stacks/Two/cdk.tf.json",
    });
  });

  test("renders HCL when SYNTH_HCL_OUTPUT is set", () => {
    const previous = process.env.SYNTH_HCL_OUTPUT;
    process.env.SYNTH_HCL_OUTPUT = "true";
    const outdir = tmp("hosted-synthesis.");
    let a: TestResource;
    try {
      const { stack } = hosted(new ForeignRoot(), "Host", "Hcl");
      a = new TestResource(stack, "a", { name: "a" });

      const manifest = HostedSynthesis.synth([stack], { outdir });

      expect(manifest.stacks.Hcl.synthesizedStackPath).toEqual(
        "stacks/Hcl/cdk.tf",
      );
    } finally {
      if (previous === undefined) delete process.env.SYNTH_HCL_OUTPUT;
      else process.env.SYNTH_HCL_OUTPUT = previous;
    }
    expect(
      fs.readFileSync(path.join(outdir, "stacks", "Hcl", "cdk.tf"), "utf8"),
    ).toContain(`resource "test_resource" "${a!.friendlyUniqueId}"`);
  });

  test("invokes aspects first and prepares what they and elements add before validating", () => {
    const root = new ForeignRoot();
    const { host, stack } = hosted(root, "Host", "Order");
    new FanOut(new Construct(host, "S"), "FanOut", (self) => {
      if (!self.node.tryFindChild("Child")) {
        new TestResource(self, "Child", { name: "from-prepare" });
      }
    });
    Aspects.of(host).add({
      visit(node) {
        if (node === host) {
          new TestResource(host, "FromAspect", { name: "from-aspect" });
        }
      },
    });
    const outdir = tmp("hosted-synthesis.");

    HostedSynthesis.synth([stack], { outdir });

    const names = Object.values<any>(
      readStack(outdir, "Order").resource.test_resource,
    )
      .map((r) => r.name)
      .sort();
    expect(names).toEqual(["from-aspect", "from-prepare"]);
  });

  test("validates after preparing, and skips validation when asked", () => {
    const root = new ForeignRoot();
    const { host, stack } = hosted(root, "Host", "Validated");
    new FanOut(host, "FanOut", (self) => {
      if (!self.node.tryFindChild("Child")) {
        new TestResource(self, "Child", { name: "x" }).node.addValidation({
          validate: () => ["invalid child"],
        });
      }
    });

    expect(() =>
      HostedSynthesis.synth([stack], { outdir: tmp("hosted-synthesis.") }),
    ).toThrow("[Host/FanOut/Child] invalid child");
    expect(() =>
      HostedSynthesis.synth([stack], {
        outdir: tmp("hosted-synthesis."),
        skipValidation: true,
      }),
    ).not.toThrow();
  });

  test("fails on an error annotation of a hosted element", () => {
    const root = new ForeignRoot();
    const { host, stack } = hosted(root, "Host", "Annotated");
    Annotations.of(new TestResource(host, "r", { name: "x" })).addError(
      "no good",
    );

    expect(() =>
      HostedSynthesis.synth([stack], { outdir: tmp("hosted-synthesis.") }),
    ).toThrow("[Host/r] no good");
  });

  test("fails for hosted stacks that share an id", () => {
    const root = new ForeignRoot();
    const a = hosted(root, "HostA", "Same");
    const b = hosted(root, "HostB", "Same");

    expect(() =>
      HostedSynthesis.synth([a.stack, b.stack], {
        outdir: tmp("hosted-synthesis."),
      }),
    ).toThrow(/'HostA\/Same', 'HostB\/Same' share the stack id 'Same'/);
  });

  test("runs the module id migration aspect without an App", () => {
    const root = new ForeignRoot();
    const { stack } = hosted(root, "Host", "Migrate");
    new TestModule(stack, "mod");
    Aspects.of(stack).add(new MigrateIds());
    const outdir = tmp("hosted-synthesis.");

    const manifest = HostedSynthesis.synth([stack], { outdir });

    expect(manifest.stacks.Migrate.annotations).toEqual([
      expect.objectContaining({
        constructPath: "Host/Migrate/mod",
        message: expect.stringContaining(
          `" in the stack's output directory to migrate`,
        ),
      }),
    ]);
  });
});

class TestModule extends TerraformModule {
  constructor(scope: Construct, id: string) {
    super(scope, id, { source: "terraform-aws-modules/vpc/aws" });
  }
  protected synthesizeAttributes() {
    return {};
  }
}

describe("HostedSynthesis with an unhosted stack", () => {
  test("is rejected", () => {
    const stack = new TerraformStack(new ForeignRoot(), "Plain");
    expect(() =>
      HostedSynthesis.synth([stack], { outdir: tmp("hosted-synthesis.") }),
    ).toThrow(/'Plain' with HostedSynthesis: it is not hosted/);
  });
});

describe("a cross-stack reference involving a hosted stack", () => {
  test("fails with an error that names both stacks, not a missing App", () => {
    const root = new ForeignRoot();
    const one = hosted(root, "HostOne", "One");
    const two = hosted(root, "HostTwo", "Two");
    const source = new TestResource(one.stack, "source", { name: "s" });
    new TestResource(two.stack, "target", { name: source.stringValue });

    expect(() =>
      HostedSynthesis.synth([one.stack, two.stack], {
        outdir: tmp("hosted-synthesis."),
      }),
    ).toThrow(
      /Cannot reference an element of the TerraformStack at 'HostOne\/One' from the TerraformStack at 'HostTwo\/Two': cross-stack references are not supported/,
    );
  });

  test("fails for an element under another host just like for another stack", () => {
    const root = new ForeignRoot();
    const one = hosted(root, "HostOne", "One");
    const two = hosted(root, "HostTwo", "Two");
    const foreign = new TestResource(new Construct(two.host, "S"), "foreign", {
      name: "f",
    });
    new TestResource(one.host, "target", { name: foreign.stringValue });

    expect(() =>
      HostedSynthesis.synth([one.stack], { outdir: tmp("hosted-synthesis.") }),
    ).toThrow(/at 'HostTwo\/Two' from the TerraformStack at 'HostOne\/One'/);
  });
});

describe("context in a hosted stack", () => {
  const stackMetadataVersion = (root: Construct) => {
    const { stack } = hosted(root, "Host", "Versioned");
    const outdir = tmp("hosted-synthesis.");
    HostedSynthesis.synth([stack], { outdir });
    return readStack(outdir, "Versioned")["//"].metadata.version;
  };

  test("defaults cdktfVersion to the cdktn version", () => {
    expect(stackMetadataVersion(new ForeignRoot())).toEqual(version);
  });

  // A guard that the default never overrides context, not a regression test of the default.
  test("keeps a cdktfVersion the foreign tree sets itself", () => {
    const root = new ForeignRoot();
    root.node.setContext("cdktfVersion", "9.9.9");
    expect(stackMetadataVersion(root)).toEqual("9.9.9");
  });
});

// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct, IConstruct } from "constructs";
import * as fs from "fs";
import * as path from "path";
import {
  Annotations,
  Aspects,
  HostedSynthesis,
  IAspect,
  IForeignTokenResolver,
  OpenTofuEncryption,
  OpenTofuPbkdf2KeyProvider,
  S3Backend,
  TerraformAsset,
  TerraformElement,
  TerraformStack,
  TerraformVariable,
} from "../src";
import { TestProvider, TestResource } from "./helper";
import { createTmpHelper } from "./helper/tmp";

const tmp = createTmpHelper();

/** A tree root and a host that know nothing about cdktn, like an aws-cdk App and Stack. */
class ForeignRoot extends Construct {
  constructor() {
    super(undefined as any, "");
  }
}

/** A hosted stack, `Tf`, under `host`, with its provider inside it. */
function hostedStack(host: Construct, id = "Tf") {
  const stack = TerraformStack.attachToHost(host, new TerraformStack(host, id));
  new TestProvider(stack, "provider", {});
  return stack;
}

function synth(stack: TerraformStack) {
  const outdir = tmp("hosted-stack.");
  const manifest = HostedSynthesis.synth([stack], { outdir });
  return {
    outdir,
    manifest,
    tf: JSON.parse(
      fs.readFileSync(
        path.join(outdir, "stacks", stack.node.id, "cdk.tf.json"),
        "utf8",
      ),
    ),
  };
}

const resources = (tf: any): string[] =>
  Object.keys(tf.resource?.test_resource ?? {}).sort();
const names = (tf: any): string[] =>
  Object.values<any>(tf.resource?.test_resource ?? {})
    .map((r) => r.name)
    .sort();

describe("a TerraformStack hosted in a foreign construct tree", () => {
  test("owns resources created inside it, under a sibling of it and nowhere else", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const inside = new TestResource(stack, "inside", { name: "in" });
    const sibling = new Construct(host, "Sibling");
    new TestResource(sibling, "outside", { name: "out" });

    const other = new Construct(root, "OtherHost");
    const otherStack = hostedStack(other, "TfOther");
    new TestResource(new Construct(other, "Sibling"), "elsewhere", {
      name: "else",
    });

    const { tf } = synth(stack);
    expect(tf.resource.test_resource[inside.friendlyUniqueId].name).toEqual(
      "in",
    );
    expect(names(tf)).toEqual(["in", "out"]);
    expect(Object.keys(tf.provider)).toEqual(["test"]);

    const otherSynth = synth(otherStack);
    expect(names(otherSynth.tf)).toEqual(["else"]);
  });

  test("resolves TerraformStack.of through the host for any construct under it", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const deep = new Construct(new Construct(host, "A"), "B");
    expect(TerraformStack.of(new TestResource(deep, "r", { name: "x" }))).toBe(
      stack,
    );
    expect(TerraformStack.of(deep)).toBe(stack);
  });

  test("leaves out elements of a regular TerraformStack nested under the host", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const nested = new TerraformStack(new Construct(host, "Sibling"), "Nested");
    new TestProvider(nested, "provider", {});
    new TestResource(nested, "nested", { name: "nested" });
    new TestResource(new Construct(host, "Mine"), "mine", { name: "mine" });

    expect(TerraformStack.of(nested.node.findChild("nested"))).toBe(nested);
    expect(names(synth(stack).tf)).toEqual(["mine"]);
  });

  test("derives the logical id of an element outside the stack from its path relative to the host", () => {
    const root = new ForeignRoot();
    const host = new Construct(new Construct(root, "Deeper"), "Host");
    const stack = hostedStack(host);
    const hosted = new TestResource(new Construct(host, "Fn"), "ErrorMonitor", {
      name: "m",
    });

    // The same relative path inside a regular stack yields the same id.
    const regular = new TerraformStack(new ForeignRoot(), "Regular");
    const native = new TestResource(
      new Construct(regular, "Fn"),
      "ErrorMonitor",
      { name: "m" },
    );

    expect(hosted.friendlyUniqueId).toMatch(/^Fn_ErrorMonitor_[0-9A-F]{8}$/);
    expect(hosted.friendlyUniqueId).toEqual(native.friendlyUniqueId);
    expect(resources(synth(stack).tf)).toEqual([hosted.friendlyUniqueId]);
  });

  test("names elements inside and outside the stack relative to the host, so same ids cannot collide", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const inside = new TestResource(stack, "X", { name: "inside" });
    new TestResource(host, "X", { name: "outside" });
    new TestResource(new Construct(stack, "G"), "X", { name: "inside-g" });
    new TestResource(new Construct(host, "G"), "X", { name: "outside-g" });

    const { tf } = synth(stack);
    expect(names(tf)).toEqual(["inside", "inside-g", "outside", "outside-g"]);
    expect(inside.friendlyUniqueId).toMatch(/^Tf_X_[0-9A-F]{8}$/);
    expect(tf.resource.test_resource[inside.friendlyUniqueId].name).toEqual(
      "inside",
    );
  });

  test("references between elements inside and outside the stack resolve to each other", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const inside = new TestResource(stack, "inside", { name: "in" });
    const outside = new TestResource(new Construct(host, "S"), "outside", {
      name: inside.getStringAttribute("id"),
    });
    const back = new TestResource(stack, "back", {
      name: outside.getStringAttribute("id"),
    });

    const { tf } = synth(stack);
    expect(tf.resource.test_resource[outside.friendlyUniqueId].name).toEqual(
      `${"$"}{test_resource.${inside.friendlyUniqueId}.id}`,
    );
    expect(tf.resource.test_resource[back.friendlyUniqueId].name).toEqual(
      `\${test_resource.${outside.friendlyUniqueId}.id}`,
    );
  });

  test("applies a foreign token resolver registered on the stack to elements outside it, and not in another host", () => {
    const resolver: IForeignTokenResolver = {
      claimsString: (s) => s.includes("<foreign>"),
      claimsNumber: () => false,
      claimsList: () => false,
      resolve: (s: string) => s.replace("<foreign>", "translated"),
    };
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    stack.registerForeignTokenResolver(resolver);
    new TestResource(new Construct(host, "S"), "outside", {
      name: "a-<foreign>",
    });
    const other = new Construct(root, "OtherHost");
    const otherStack = hostedStack(other, "TfOther");
    new TestResource(new Construct(other, "S"), "elsewhere", {
      name: "b-<foreign>",
    });

    expect(names(synth(stack).tf)).toEqual(["a-translated"]);
    expect(names(synth(otherStack).tf)).toEqual(["b-<foreign>"]);
  });

  test("finds a provider and a backend under the host, outside the stack", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = TerraformStack.attachToHost(
      host,
      new TerraformStack(host, "Tf"),
    );
    const shared = new Construct(host, "Shared");
    new TestProvider(shared, "provider", {});
    new S3Backend(shared, { bucket: "b", key: "k" });
    new TestResource(stack, "r", { name: "x" });

    const { tf } = synth(stack);
    expect(Object.keys(tf.provider)).toEqual(["test"]);
    expect(Object.keys(tf.terraform.backend)).toEqual(["s3"]);
  });

  test("requires the provider of an outside resource to be in the host, not another host", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = TerraformStack.attachToHost(
      host,
      new TerraformStack(host, "Tf"),
    );
    new TestResource(new Construct(host, "S"), "r", { name: "x" });
    hostedStack(new Construct(root, "OtherHost"), "TfOther");

    expect(() => synth(stack)).toThrow(
      /Found resources without a matching provider construct.*'Tf'.*test/s,
    );
  });

  test("invokes an Aspect on the host for every hosted element exactly once and for no foreign element", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    new TestResource(stack, "inside", { name: "in" });
    new TestResource(new Construct(host, "S"), "outside", { name: "out" });
    const otherHost = new Construct(root, "OtherHost");
    hostedStack(otherHost, "TfOther");
    new TestResource(otherHost, "foreign", { name: "f" });
    new TestResource(
      new TerraformStack(new Construct(host, "N"), "Nested"),
      "nested",
      { name: "n" },
    );

    const visited: string[] = [];
    const aspect: IAspect = {
      visit(node: IConstruct) {
        if (TerraformElement.isTerraformElement(node)) {
          visited.push(node.node.path);
        }
      },
    };
    Aspects.of(host).add(aspect);
    synth(stack);

    expect(visited.sort()).toEqual([
      "Host/S/outside",
      "Host/Tf/inside",
      "Host/Tf/provider",
    ]);
  });

  test("runs validations of hosted elements once, and none of another host's", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const calls: string[] = [];
    const validating = (scope: Construct, id: string) => {
      const r = new TestResource(scope, id, { name: id });
      r.node.addValidation({
        validate: () => {
          calls.push(r.node.path);
          return [];
        },
      });
    };
    validating(stack, "inside");
    validating(new Construct(host, "S"), "outside");
    const otherHost = new Construct(root, "OtherHost");
    hostedStack(otherHost, "TfOther");
    validating(otherHost, "foreign");

    synth(stack);
    expect(calls.sort()).toEqual(["Host/S/outside", "Host/Tf/inside"]);
  });

  test("reports a validation failure of an element outside the stack", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    new TestResource(new Construct(host, "S"), "bad", {
      name: "x",
    }).node.addValidation({ validate: () => ["bad element"] });

    expect(() => synth(stack)).toThrow("[Host/S/bad] bad element");
  });

  test("collects annotations and writes assets of constructs outside the stack", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);
    const sibling = new Construct(host, "S");
    Annotations.of(new TestResource(sibling, "r", { name: "x" })).addWarning(
      "watch out",
    );
    const assetSource = path.join(__dirname, "fixtures", "asset-1.txt");
    const asset = new TerraformAsset(sibling, "asset", { path: assetSource });
    const otherHost = new Construct(root, "OtherHost");
    hostedStack(otherHost, "TfOther");
    new TerraformAsset(new Construct(otherHost, "S"), "asset", {
      path: assetSource,
    });

    const { manifest, outdir } = synth(stack);
    expect(
      fs.readFileSync(path.join(outdir, "stacks", "Tf", asset.path), "utf8"),
    ).toEqual(fs.readFileSync(assetSource, "utf8"));
    expect(fs.readdirSync(path.join(outdir, "stacks"))).toEqual(["Tf"]);
    expect(manifest.stacks.Tf.annotations).toEqual([
      expect.objectContaining({
        constructPath: "Host/S/r",
        message: "watch out",
      }),
    ]);
  });

  test("rejects a second stack for a host, a second host for a stack and a host that is not an ancestor", () => {
    const root = new ForeignRoot();
    const host = new Construct(root, "Host");
    const stack = hostedStack(host);

    expect(() =>
      TerraformStack.attachToHost(host, new TerraformStack(host, "Second")),
    ).toThrow(/The host 'Host' already has a hosted TerraformStack/);
    expect(() =>
      TerraformStack.attachToHost(new Construct(root, "H2"), stack),
    ).toThrow(/must be a construct that is a strict ancestor of the stack/);
    expect(() => TerraformStack.attachToHost(host.node.scope!, stack)).toThrow(
      /The stack 'Host\/Tf' already has a hosted TerraformStack/,
    );
    expect(() =>
      TerraformStack.attachToHost(stack, new TerraformStack(stack, "Inner")),
    ).toThrow(/must not be a TerraformStack/);
  });
});

describe("host nesting", () => {
  test("a host below another host keeps its elements out of the outer stack", () => {
    const root = new ForeignRoot();
    const outerHost = new Construct(root, "Outer");
    const outer = hostedStack(outerHost, "TfOuter");
    const innerHost = new Construct(outerHost, "InnerHost");
    const inner = hostedStack(innerHost, "TfInner");
    new TestResource(outerHost, "o", { name: "outer" });
    new TestResource(innerHost, "i", { name: "inner" });

    expect(names(synth(outer).tf)).toEqual(["outer"]);
    expect(names(synth(inner).tf)).toEqual(["inner"]);
  });

  test("rejects a host inside another TerraformStack", () => {
    const root = new ForeignRoot();
    const outer = hostedStack(new Construct(root, "Host"));
    const innerHost = new Construct(outer, "InnerHost");
    const innerStack = new TerraformStack(innerHost, "Inner");

    expect(() => TerraformStack.attachToHost(innerHost, innerStack)).toThrow(
      /Cannot attach the TerraformStack at .*Inner/,
    );
  });
});

describe("OpenTofuEncryption under the host, outside the stack", () => {
  const tofuHost = () => {
    const root = new ForeignRoot();
    root.node.setContext("targetVersions", { opentofu: ">=1.8.0" });
    return new Construct(root, "Host");
  };
  const encrypt = (scope: Construct, passphrase: string) =>
    OpenTofuEncryption.withKeys(scope, "encryption", {
      keys: new OpenTofuPbkdf2KeyProvider("main", { passphrase }),
    });
  const passphrase = (scope: Construct) =>
    new TerraformVariable(scope, "passphrase", { sensitive: true });
  const usesVariable = (variable: TerraformVariable) => ({
    pbkdf2: { main: { passphrase: `\${var.${variable.friendlyUniqueId}}` } },
  });
  const keyProviders = (stack: TerraformStack) =>
    JSON.parse(
      fs.readFileSync(
        path.join(synth(stack).outdir, "stacks", "Tf", "settings.tofu.json"),
        "utf8",
      ),
    ).terraform.encryption.key_provider;

  test("writes the encryption block of the hosted stack", () => {
    const host = tofuHost();
    const stack = hostedStack(host);
    const variable = passphrase(stack);
    encrypt(new Construct(host, "Sec"), variable.stringValue);

    expect(keyProviders(stack)).toEqual(usesVariable(variable));
  });

  test("rejects a second encryption under the same host", () => {
    const host = tofuHost();
    hostedStack(host);
    encrypt(new Construct(host, "A"), "${var.p}");

    expect(() => encrypt(new Construct(host, "B"), "${var.p}")).toThrow(
      /The stack at 'Host\/Tf' already has an OpenTofuEncryption/,
    );
  });

  test("accepts a key provider input from a variable declared under the host", () => {
    const host = tofuHost();
    const stack = hostedStack(host);
    const variable = passphrase(new Construct(host, "Vars"));
    encrypt(stack, variable.stringValue);

    expect(keyProviders(stack)).toEqual(usesVariable(variable));
  });
});

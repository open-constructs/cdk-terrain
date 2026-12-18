// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import {
  App,
  Fn,
  Lazy,
  Testing,
  TerraformLocal,
  TerraformStack,
  Token,
} from "../src";
import { ESCAPE_LITERAL_TEMPLATE_KEYS } from "../src/features";
import { quotedStringKey } from "../src/hcl/quoted-string-key";
import { renderMap } from "../src/hcl/render";
import { call, Expression } from "../src/tfExpression";
import { resolve } from "../src/_tokens";
import { TestProvider, TestResource } from "./helper";

const stack = new TerraformStack(new Construct(undefined as any, "scope"), "s");
const resolveExpression = (expr: Expression) => resolve(stack, expr);

describe("quotedStringKey", () => {
  it.each([
    ["plain", `"plain"`],
    ['he"llo', `"he\\"llo"`],
    ["a\\b", `"a\\\\b"`],
    ["${injected}", `"$\${injected}"`],
    ["%{if x}", `"%%{if x}"`],
    ["line\nbreak", `"line\\nbreak"`],
    ["back\bspace", `"back\\u0008space"`],
    ["form\ffeed", `"form\\u000cfeed"`],
    ["\\b", `"\\\\b"`],
  ])("serializes %j", (key, expected) => {
    expect(quotedStringKey(key)).toBe(expected);
  });
});

describe("object keys in expressions", () => {
  it.each([
    ['he"llo', `{"he\\"llo" = "x"}`],
    ["${injected}", `{"$\${injected}" = "x"}`],
    ["a\\b", `{"a\\\\b" = "x"}`],
  ])("escapes the key %j of a direct object argument", (key, expected) => {
    expect(resolveExpression(call("lookup", [{ [key]: "x" }]))).toBe(
      `\${lookup(${expected})}`,
    );
  });

  it("escapes the key of an object wrapped in a token", () => {
    expect(
      resolveExpression(call("lookup", [Token.asAny({ 'he"llo': "x" })])),
    ).toBe(`\${lookup({"he\\"llo" = "x"})}`);
  });

  it("renders a pure token key as a parenthesised key expression", () => {
    const res = new TestResource(stack, "object-keys-pure", {
      name: "test",
    });
    expect(resolveExpression(call("merge", [{ [res.stringValue]: "v" }]))).toBe(
      `\${merge({(test_resource.object-keys-pure.string_value) = "v"})}`,
    );
  });

  it("renders a mixed literal/token key as a parenthesised interpolation", () => {
    const res = new TestResource(stack, "object-keys-mixed", {
      name: "test",
    });
    expect(
      resolveExpression(call("merge", [{ [`pre-${res.stringValue}`]: "w" }])),
    ).toBe(
      `\${merge({("pre-\${test_resource.object-keys-mixed.string_value}") = "w"})}`,
    );
  });

  it("escapes a quote in the literal fragment of a mixed key", () => {
    const res = new TestResource(stack, "object-keys-mixed-quote", {
      name: "test",
    });
    expect(
      resolveExpression(
        call("merge", [{ [`prefix"-${res.stringValue}`]: "w" }]),
      ),
    ).toBe(
      `\${merge({("prefix\\"-\${test_resource.object-keys-mixed-quote.string_value}") = "w"})}`,
    );
  });

  it("escapes a backslash in the literal fragment of a mixed key", () => {
    const res = new TestResource(stack, "object-keys-mixed-backslash", {
      name: "test",
    });
    expect(
      resolveExpression(call("merge", [{ [`a\\b-${res.stringValue}`]: "w" }])),
    ).toBe(
      `\${merge({("a\\\\b-\${test_resource.object-keys-mixed-backslash.string_value}") = "w"})}`,
    );
  });
});

describe("map keys in the HCL renderer", () => {
  it("keeps bare identifiers unquoted", () => {
    expect(renderMap({ simple_key: "x" })).toBe(`{\nsimple_key = "x"\n}`);
  });

  it.each([
    ['he"llo', `"he\\"llo"`],
    ["a\\b", `"a\\\\b"`],
    ["with space", `"with space"`],
  ])("quotes the key %j", (key, expected) => {
    expect(renderMap({ [key]: "x" })).toBe(`{\n${expected} = "x"\n}`);
  });

  it("keeps a function-token key with a quoted string literal parseable", () => {
    const app = Testing.app();
    const localStack = new TerraformStack(app, "test");

    new TerraformLocal(localStack, "m", { [Fn.lower("ABC")]: "v" });

    const hcl = Testing.synthHcl(localStack);
    expect(hcl).toContain(`"\${lower("ABC")}" = "v"`);
  });

  it("keeps a resource-reference key as an interpolation", () => {
    const app = Testing.app();
    const localStack = new TerraformStack(app, "test");
    const res = new TestResource(localStack, "res", { name: "test" });

    new TerraformLocal(localStack, "m", { [res.stringValue]: "v" });

    const hcl = Testing.synthHcl(localStack);
    expect(hcl).toContain(`"\${test_resource.res.string_value}" = "v"`);
  });
});

describe("literal template sequences in map keys (#605)", () => {
  it("escapes literal ${...} and %{...} keys in both JSON and HCL when enabled, while keeping token keys", () => {
    const app = Testing.app();
    expect(app.node.tryGetContext(ESCAPE_LITERAL_TEMPLATE_KEYS)).toBe("true");
    const s = new TerraformStack(app, "test");
    new TestProvider(s, "provider", {});
    const res = new TestResource(s, "res", { name: "test" });

    new TerraformLocal(s, "m", {
      "${1+1}": "a",
      "%{if true}x%{endif}": "b",
      [res.stringValue]: "c",
      [`${"${1+1}"}-${res.stringValue}`]: "d",
    });

    new TestResource(s, "map_res", {
      name: "map",
      tags: {
        "${1+1}": "a",
        "%{if true}x%{endif}": "b",
        [res.stringValue]: "c",
      },
    });

    const json = JSON.parse(Testing.synth(s));
    expect(json.locals.m).toEqual({
      "$${1+1}": "a",
      "%%{if true}x%%{endif}": "b",
      "${test_resource.res.string_value}": "c",
      "$${1+1}-${test_resource.res.string_value}": "d",
    });
    expect(json.resource.test_resource.map_res.tags).toEqual({
      "$${1+1}": "a",
      "%%{if true}x%%{endif}": "b",
      "${test_resource.res.string_value}": "c",
    });

    const hcl = Testing.synthHcl(s);
    expect(hcl).toContain(`"$\${1+1}" = "a"`);
    expect(hcl).toContain(`"%%{if true}x%%{endif}" = "b"`);
    expect(hcl).toContain(`"\${test_resource.res.string_value}" = "c"`);
    expect(hcl).toContain(
      `"$\${1+1}-\${test_resource.res.string_value}" = "d"`,
    );
  });

  it("does not double-escape literal keys inside Fn expression objects wrapped in Token.asAny", () => {
    const app = Testing.app();
    const s = new TerraformStack(app, "test");
    new TerraformLocal(
      s,
      "v",
      Fn.lookup(Token.asAny({ "${1+1}": "a" }), "${1+1}", "fallback"),
    );

    const json = JSON.parse(Testing.synth(s));
    expect(json.locals.v).toBe(
      '${lookup({"$${1+1}" = "a"}, "$${1+1}", "fallback")}',
    );
  });

  it("leaves literal ${...} and %{...} map keys unescaped when the feature flag is disabled", () => {
    const app = new App();
    expect(
      app.node.tryGetContext(ESCAPE_LITERAL_TEMPLATE_KEYS),
    ).toBeUndefined();
    const s = new TerraformStack(app, "test");

    new TerraformLocal(s, "m", {
      "${1+1}": "a",
      "%{if true}x%{endif}": "b",
    });

    const json = JSON.parse(Testing.synth(s));
    expect(json.locals.m).toEqual({
      "${1+1}": "a",
      "%{if true}x%{endif}": "b",
    });

    const hcl = Testing.synthHcl(s);
    expect(hcl).toContain(`"\${1+1}" = "a"`);
    expect(hcl).toContain(`"%{if true}x%{endif}" = "b"`);
  });

  it("does not escape a key that is itself a token (e.g. Lazy.stringValue)", () => {
    const app = Testing.app();
    const s = new TerraformStack(app, "test");
    const tokenKey = Lazy.stringValue({ produce: () => "${1+1}" });

    new TerraformLocal(s, "m", {
      [tokenKey]: "a",
    });

    const json = JSON.parse(Testing.synth(s));
    expect(json.locals.m).toEqual({
      "${1+1}": "a",
    });

    const hcl = Testing.synthHcl(s);
    expect(hcl).toContain(`"\${1+1}" = "a"`);
  });

  it.each([false, true])(
    "preserves undefined deletion and Lazy replacement in stack.addOverride (flag=%s)",
    (flagEnabled) => {
      const app = flagEnabled ? Testing.app() : new App();
      const s = new TerraformStack(app, "test");

      new TerraformLocal(s, "foo", "bar");
      new TerraformLocal(s, "x", { a: 1 });

      s.addOverride("locals.foo", undefined);
      s.addOverride("locals.x", Lazy.anyValue({ produce: () => ({ b: 2 }) }));

      const json = JSON.parse(Testing.synth(s));
      expect(json.locals.foo).toBeUndefined();
      expect(json.locals.x).toEqual({ b: 2 });
    },
  );

  it("escapes literal keys arriving through stack.addOverride when flag is enabled", () => {
    const app = Testing.app();
    const s = new TerraformStack(app, "test");

    s.addOverride("locals.m.${1+1}", "v");
    s.addOverride("locals.arr", [{ "%{if true}x%{endif}": "w" }]);

    const json = JSON.parse(Testing.synth(s));
    expect(json.locals.m).toEqual({
      "$${1+1}": "v",
    });
    expect(json.locals.arr).toEqual([{ "%%{if true}x%%{endif}": "w" }]);
  });
});

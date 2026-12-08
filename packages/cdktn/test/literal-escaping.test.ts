// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Fn, TerraformStack, Testing } from "../src";
import { resolve } from "../src/_tokens";
import { Op } from "../src/terraform-operators";
import { TestProvider, TestResource } from "./helper";

/**
 * Where literal text is escaped for Terraform's template syntax.
 *
 * - Expression string literals (function arguments, Fn.rawString, operator
 *   operands, string literals next to tokens inside an expression) escape
 *   `${` to `$${` and `%{` to `%%{`.
 * - Plain strings (resource attributes, and plain text joined with a token
 *   outside an expression) are deliberately passed through untouched, because
 *   users write `${var.x}` / `%{ if }` in them on purpose.
 */
describe("escaping of template sequences in literal text", () => {
  const stack = new TerraformStack(Testing.app(), "stack");
  new TestProvider(stack, "provider", {});
  const token = new TestResource(stack, "res", { name: "x" }).stringValue;

  const directive = "pct %{ if true }x%{ endif }";

  describe("in expression string literals", () => {
    it.each([
      ["function argument", () => Fn.lower(directive)],
      ["Fn.rawString", () => Fn.rawString(directive)],
      ["operator operand", () => Op.eq(directive, token)],
      ["lookup key", () => Fn.lookup({ a: 1 } as any, directive, "d")],
      ["literal beside a token", () => Fn.lower(directive + token)],
    ])("escapes %%{ in a %s", (_, build) => {
      const rendered = resolve(stack, build());
      expect(rendered).toContain("pct %%{ if true }x%%{ endif }");
      expect(rendered).not.toMatch(/(?<!%)%\{/);
    });

    it("escapes %{ next to an escaped ${ independently", () => {
      expect(resolve(stack, Fn.lower("${a}%{b}"))).toBe(
        '${lower("$${a}%%{b}")}',
      );
    });

    it("escapes an already escaped %%{ in Fn.rawString, as it does $${", () => {
      expect(resolve(stack, Fn.lower(Fn.rawString("a%%{b $${c}")))).toBe(
        '${lower("a%%%{b $$${c}")}',
      );
    });

    it("does not escape an already escaped %%{ again", () => {
      expect(resolve(stack, Fn.lower("a %%{ if }"))).toBe(
        '${lower("a %%{ if }")}',
      );
    });

    // Unlike $${, which is escaped again and so reads back verbatim, a %%{
    // run passes through: Terraform reads %%{ as %{ and %%%{ as %%{.
    it("passes %%%{ through unchanged, while $${ is escaped again", () => {
      expect(resolve(stack, Fn.lower("a %%%{ if } $${b}"))).toBe(
        '${lower("a %%%{ if } $$${b}")}',
      );
    });

    it("leaves a lone % and braces alone", () => {
      expect(resolve(stack, Fn.lower("100% {x} %"))).toBe(
        '${lower("100% {x} %")}',
      );
    });
  });

  describe("in plain strings", () => {
    it("passes a resource attribute value through unescaped, as it does for ${", () => {
      expect(resolve(stack, "a ${x} " + directive)).toBe("a ${x} " + directive);
    });

    it("passes plain text joined with a token outside an expression through", () => {
      expect(resolve(stack, directive + token)).toBe(
        directive + "${test_resource.res.string_value}",
      );
    });
  });
});

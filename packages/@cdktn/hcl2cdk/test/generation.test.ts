/**
 * Copyright (c) HashiCorp, Inc.
 * SPDX-License-Identifier: MPL-2.0
 */

import { variableTypeToAst } from "../src/generation";
import { ProgramScope } from "../src/types";
import { astToCode } from "./helpers/testHelpers";

describe("variableTypeToAst", () => {
  async function run(type: string) {
    return astToCode(
      await variableTypeToAst(
        {
          importables: [],
        } as unknown as ProgramScope,
        type,
      ),
    );
  }

  it("should convert a simple type", async () => {
    expect(await run("${string}")).toMatchInlineSnapshot(
      `"VariableType.STRING"`,
    );
  });

  it("should convert a object type", async () => {
    expect(
      await run(
        "${object({\n          name    = string\n          address = string\n        })}",
      ),
    ).toMatchInlineSnapshot(`
      "VariableType.object({
        "address": VariableType.STRING,
        "name": VariableType.STRING
      })"
    `);
  });

  it("should convert a list type", async () => {
    expect(
      await run(
        "${list(object({\n            internal = number\n            external = number\n            protocol = string\n        }))}",
      ),
    ).toMatchInlineSnapshot(`
      "VariableType.list(VariableType.object({
        "external": VariableType.NUMBER,
        "internal": VariableType.NUMBER,
        "protocol": VariableType.STRING
      }))"
    `);
  });

  it("should convert a set type", async () => {
    expect(await run("${set(string)}")).toMatchInlineSnapshot(
      `"VariableType.set(VariableType.STRING)"`,
    );
  });

  it("should convert a map type", async () => {
    expect(await run("${map(string)}")).toMatchInlineSnapshot(
      `"VariableType.map(VariableType.STRING)"`,
    );
  });

  it("should convert a tuple type", async () => {
    expect(await run("${tuple(string, number, bool)}")).toMatchInlineSnapshot(
      `"VariableType.tuple(VariableType.STRING, VariableType.NUMBER, VariableType.BOOL)"`,
    );
  });

  it("should convert a bracketed tuple type", async () => {
    expect(await run("${tuple([string, number, bool])}")).toMatchInlineSnapshot(
      `"VariableType.tuple(VariableType.STRING, VariableType.NUMBER, VariableType.BOOL)"`,
    );
  });

  it("should convert an empty tuple type", async () => {
    expect(await run("${tuple([])}")).toMatchInlineSnapshot(
      `"VariableType.tuple()"`,
    );
  });

  it("should convert a tuple nested in a list", async () => {
    expect(await run("${list(tuple([string]))}")).toMatchInlineSnapshot(
      `"VariableType.list(VariableType.tuple(VariableType.STRING))"`,
    );
  });

  it("should convert complex object attribute types", async () => {
    expect(
      await run(
        "${object({\n          a = list(string)\n          b = tuple([string, number])\n          c = object({ d = map(bool) })\n        })}",
      ),
    ).toMatchInlineSnapshot(`
     "VariableType.object({
       "a": VariableType.list(VariableType.STRING),
       "b": VariableType.tuple(VariableType.STRING, VariableType.NUMBER),
       "c": VariableType.object({
         "d": VariableType.map(VariableType.BOOL)
       })
     })"
    `);
  });

  it("should keep optional object attributes", async () => {
    expect(
      await run(
        "${object({\n          a = optional(string)\n          b = optional(list(number), [])\n        })}",
      ),
    ).toMatchInlineSnapshot(`
     "VariableType.object({
       "a": "optional(string)",
       "b": "optional(list(number), [])"
     })"
    `);
  });
});

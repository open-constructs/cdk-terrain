// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as path from "path";
import * as ts from "typescript";
import { generateProviderBindingsFromSchema } from "..";
import { AttributeType, mkdtemp } from "@cdktn/commons";
import { schema, SchemaBuilder as S } from "./edge-provider-schema/builder";

const object: AttributeType = ["object", { v: "string" }];
const attributes = () =>
  new S()
    .attribute({ name: "list_list", type: ["list", ["list", object]] })
    .attribute({ name: "list_set", type: ["list", ["set", object]] })
    .attribute({ name: "set_list", type: ["set", ["list", object]] })
    .attribute({ name: "set_set", type: ["set", ["set", object]] })
    .attribute({ name: "list_map", type: ["list", ["map", object]] })
    .attribute({ name: "map_list", type: ["map", ["list", object]] });

const fixture = schema({
  name: "nested",
  provider: new S().build(),
  dataSources: {},
  resources: {
    collections: attributes()
      .listBlock({
        name: "in_block",
        block: attributes().asBlock(),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// Type-checks generated bindings the way jsii compiles them (strict, no unused locals).
function typeErrors(root: string): string[] {
  const cdktn = path.dirname(require.resolve("cdktn/package.json"));
  const constructs = path.dirname(
    require.resolve("constructs/package.json", { paths: [cdktn] }),
  );
  const files = fs
    .readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .map((f) => path.join(root, f));
  const program = ts.createProgram(files, {
    noEmit: true,
    strict: true,
    noUnusedLocals: true,
    skipLibCheck: true,
    types: ["node"],
    typeRoots: [
      path.dirname(path.dirname(require.resolve("@types/node/package.json"))),
    ],
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: {
      cdktn: [path.join(cdktn, "lib/index.d.ts")],
      constructs: [path.join(constructs, "lib/index.d.ts")],
    },
  });
  return ts
    .getPreEmitDiagnostics(program)
    .map((d) =>
      ts.flattenDiagnosticMessageText(d.messageText, "\n").slice(0, 200),
    );
}

describe("collections of collections of objects", () => {
  it("generate bindings that type-check", () =>
    mkdtemp(async (dir) => {
      await generateProviderBindingsFromSchema(dir, fixture);
      expect(typeErrors(path.join(dir, "providers", "nested"))).toEqual([]);
    }));
});

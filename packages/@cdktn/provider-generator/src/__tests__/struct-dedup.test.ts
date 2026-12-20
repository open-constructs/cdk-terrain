// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";
import * as ts from "typescript";
import { generateProviderBindingsFromSchema } from "..";
import { AttributeType, Block, mkdtemp } from "@cdktn/commons";
import { CodeMaker } from "codemaker";
import { schema, SchemaBuilder as S } from "./edge-provider-schema/builder";

const leaf = (name: string, type: AttributeType) =>
  new S().attribute({ name, type }).asBlock();
const nested = (type: AttributeType) =>
  new S()
    .listBlock({
      name: "inner",
      block: leaf("w", type),
      minItems: 0,
      maxItems: 9,
    })
    .asBlock();

const block = (name: string, b: Block) =>
  new S().listBlock({ name, block: b, minItems: 0, maxItems: 9 }).asBlock();
// same_a/same_b, one_a/one_b and twin_a/twin_b each share a shape (lists and
// single items take different input paths; twins match all the way down);
// deep_a/deep_b match only at the first level.
const fixture = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    shapes: new S()
      .listBlock({
        name: "same_a",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "same_b",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "twin_a",
        block: nested("bool"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "twin_b",
        block: nested("bool"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "one_a",
        block: leaf("u", "string"),
        minItems: 0,
        maxItems: 1,
      })
      .listBlock({
        name: "one_b",
        block: leaf("u", "string"),
        minItems: 0,
        maxItems: 1,
      })
      .listBlock({
        name: "deep_a",
        block: nested("string"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "deep_b",
        block: nested("number"),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// Pairs whose fields match by name, type and optionality but whose mappers
// differ. aws.security_group.ingress.* has entries in CUSTOM_DEFAULTS.
const objects: AttributeType = ["list", ["object", { description: "string" }]];
const lookalikes = schema({
  name: "aws",
  provider: new S().build(),
  dataSources: {},
  resources: {
    aws_security_group: new S()
      .attribute({ name: "ingress", type: objects })
      .attribute({ name: "tag", type: objects })
      .listBlock({
        name: "as_block",
        block: block("x", leaf("v", "string")),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "as_attr",
        block: new S()
          .attribute({ name: "x", type: ["list", ["object", { v: "string" }]] })
          .asBlock(),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "write_only",
        block: new S()
          .attribute({ name: "s", type: "string", writeOnly: true })
          .asBlock(),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "plain",
        block: leaf("s", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// The same object under list(list(...)) and list(set(...)). The wrapper chain
// reaches the signature through the inner struct's nestingMode.
const wrapped = (inner: "list" | "set") =>
  new S()
    .attribute({
      name: "x",
      type: ["list", [inner, ["object", { v: "string" }]]],
    })
    .asBlock();
const wrappers = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    wrappers: new S()
      .listBlock({
        name: "lists",
        block: wrapped("list"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "sets",
        block: wrapped("set"),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// `node` nested deep enough that loop detection turns it into a cycle.
const tree = (type: AttributeType) => {
  let node = leaf("v", type);
  for (let i = 1; i < 4; i++) {
    node = new S()
      .attribute({ name: "v", type })
      .listBlock({ name: "node", block: node, minItems: 0, maxItems: 9 })
      .asBlock();
  }
  return block("node", node);
};
const trees = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    trees: new S()
      .listBlock({ name: "a", block: tree("string"), minItems: 0, maxItems: 9 })
      .listBlock({ name: "b", block: tree("string"), minItems: 0, maxItems: 9 })
      .listBlock({ name: "c", block: tree("number"), minItems: 0, maxItems: 9 })
      .build(),
  },
});

// Same-length names that differ only in case, which locales order differently.
const cased = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    cased: new S()
      .listBlock({
        name: "xy",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "x_y",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// Enough structs that the resource's structs are sharded into their own files
// (and imported back) even after same_a/same_b merge.
const wideBlocks = new S();
for (let i = 0; i < 100; i++) {
  wideBlocks.listBlock({
    name: `b${i}`,
    block: leaf(`v${i}`, "string"),
    minItems: 0,
    maxItems: 9,
  });
}
const wide = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    wide: wideBlocks
      .listBlock({
        name: "same_a",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .listBlock({
        name: "same_b",
        block: leaf("v", "string"),
        minItems: 0,
        maxItems: 9,
      })
      .build(),
  },
});

// Two shapes, a list and a single item, copied across several shards. The
// single items' wrappers don't use cdktn, so the last shard doesn't either.
const copies = new S();
for (const [prefix, maxItems] of [
  ["dup", 9],
  ["one", 1],
] as const) {
  for (let i = 0; i <= 500; i++) {
    copies.listBlock({
      name: `${prefix}_${String(i).padStart(3, "0")}`,
      block: leaf("v", "string"),
      minItems: 0,
      maxItems,
    });
  }
}
const copied = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: { copied: copies.build() },
});

// Object attributes and nested collections store other class kinds than blocks.
const attrs = schema({
  name: "dedup",
  provider: new S().build(),
  dataSources: {},
  resources: {
    attrs: new S()
      .attribute({ name: "obj_a", type: ["object", { v: "string" }] })
      .attribute({ name: "obj_b", type: ["object", { v: "string" }] })
      .attribute({ name: "map_a", type: ["map", ["object", { v: "string" }]] })
      .attribute({ name: "map_b", type: ["map", ["object", { v: "string" }]] })
      .attribute({
        name: "ll_a",
        type: ["list", ["list", ["object", { v: "string" }]]],
      })
      .attribute({
        name: "ll_b",
        type: ["list", ["list", ["object", { v: "string" }]]],
      })
      .attribute({
        name: "lm_a",
        type: ["list", ["map", ["object", { v: "string" }]]],
      })
      .attribute({
        name: "lm_b",
        type: ["list", ["map", ["object", { v: "string" }]]],
      })
      .attribute({
        name: "ml_a",
        type: ["map", ["list", ["object", { v: "string" }]]],
      })
      .attribute({
        name: "ml_b",
        type: ["map", ["list", ["object", { v: "string" }]]],
      })
      .build(),
  },
});

interface Exports {
  files: Map<string, string>;
  interfaces: Map<string, string>;
  classes: Set<string>;
  functions: Set<string>;
}

async function withBindings<T>(
  mode: string | undefined,
  provider: typeof fixture,
  providerName: string,
  inspect: (root: string) => T,
): Promise<T> {
  const previous = process.env.CDKTN_STRUCT_DEDUP_MODE;
  if (mode === undefined) delete process.env.CDKTN_STRUCT_DEDUP_MODE;
  else process.env.CDKTN_STRUCT_DEDUP_MODE = mode;
  try {
    let result!: T;
    await mkdtemp(async (dir) => {
      await generateProviderBindingsFromSchema(dir, provider);
      result = inspect(path.join(dir, "providers", providerName));
    });
    return result;
  } finally {
    if (previous === undefined) delete process.env.CDKTN_STRUCT_DEDUP_MODE;
    else process.env.CDKTN_STRUCT_DEDUP_MODE = previous;
  }
}

function generate(
  mode?: string,
  provider = fixture,
  providerName = "dedup",
): Promise<Exports> {
  return withBindings(mode, provider, providerName, (root) => {
    const exports: Exports = {
      files: new Map(),
      interfaces: new Map(),
      classes: new Set(),
      functions: new Set(),
    };
    for (const file of fs.readdirSync(root, {
      recursive: true,
      encoding: "utf8",
    })) {
      if (!file.endsWith(".ts")) continue;
      const source = fs.readFileSync(path.join(root, file), "utf8");
      exports.files.set(file.split(path.sep).join("/"), source);
      for (const m of source.matchAll(
        /\nexport interface (\w+)[^{]*\{.*?\n\}/gs,
      )) {
        exports.interfaces.set(m[1], m[0]);
      }
      for (const m of source.matchAll(/\nexport class (\w+)/g)) {
        exports.classes.add(m[1]);
      }
      for (const m of source.matchAll(/\nexport function (\w+)/g)) {
        exports.functions.add(m[1]);
      }
    }
    return exports;
  });
}

// Compiles generated bindings the way jsii does (strict, no unused locals).
function compile(root: string): ts.Program {
  const cdktn = path.dirname(require.resolve("cdktn/package.json"));
  const constructs = path.dirname(
    require.resolve("constructs/package.json", { paths: [cdktn] }),
  );
  const files = fs
    .readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .map((f) => path.join(root, f));
  return ts.createProgram(files, {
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
}

function typeErrors(
  mode: string,
  provider: typeof fixture,
  providerName: string,
): Promise<string[]> {
  return withBindings(mode, provider, providerName, (root) =>
    ts
      .getPreEmitDiagnostics(compile(root))
      .map((d) =>
        ts.flattenDiagnosticMessageText(d.messageText, "\n").slice(0, 200),
      ),
  );
}

// `Class.fooInput` -> the getter's checked return type.
function inputGetterTypes(
  mode: string | undefined,
  provider: typeof fixture,
): Promise<Map<string, string>> {
  return withBindings(mode, provider, "dedup", (root) => {
    const program = compile(root);
    const checker = program.getTypeChecker();
    const types = new Map<string, string>();
    for (const file of program.getSourceFiles()) {
      if (!file.fileName.startsWith(root)) continue;
      for (const cls of file.statements.filter(ts.isClassDeclaration)) {
        for (const member of cls.members) {
          if (
            !ts.isGetAccessor(member) ||
            !/Input$/.test(member.name.getText())
          )
            continue;
          const sig = checker.getSignatureFromDeclaration(member)!;
          types.set(
            `${cls.name!.text}.${member.name.getText()}`,
            checker.typeToString(
              checker.getReturnTypeOfSignature(sig),
              undefined,
              ts.TypeFormatFlags.NoTruncation,
            ),
          );
        }
      }
    }
    return types;
  });
}

describe("CDKTN_STRUCT_DEDUP_MODE", () => {
  let off: Exports;
  let full: Exports;
  let compat: Exports;

  beforeAll(async () => {
    off = await generate();
    full = await generate("full");
    compat = await generate("compat");
  });

  it("full merges structs of the same shape", () => {
    const same = ["ShapesSameA", "ShapesSameB"];
    expect(same.filter((n) => off.interfaces.has(n))).toEqual(same);
    expect(same.filter((n) => full.interfaces.has(n))).toHaveLength(1);
  });

  it("full merges a shared shape at every level", () => {
    const twins = [
      "ShapesTwinA",
      "ShapesTwinB",
      "ShapesTwinAInner",
      "ShapesTwinBInner",
    ];
    expect(twins.filter((n) => off.interfaces.has(n))).toEqual(twins);
    expect(twins.filter((n) => full.interfaces.has(n))).toEqual([
      "ShapesTwinA",
      "ShapesTwinAInner",
    ]);
  });

  it("full keeps structs that differ only below the first level", () => {
    const deep = [
      "ShapesDeepA",
      "ShapesDeepB",
      "ShapesDeepAInner",
      "ShapesDeepBInner",
    ];
    expect(deep.filter((n) => !full.interfaces.has(n))).toEqual([]);
  });

  describe("full keeps lookalike structs whose mappers differ", () => {
    let lookalikesFull: Exports;

    beforeAll(async () => {
      lookalikesFull = await generate("full", lookalikes, "aws");
    });

    it.each([
      ["a custom default", "SecurityGroupIngress", "SecurityGroupTag"],
      [
        "a block vs. an attribute",
        "SecurityGroupAsBlock",
        "SecurityGroupAsAttr",
      ],
      ["a write-only field", "SecurityGroupWriteOnly", "SecurityGroupPlain"],
    ])("%s", (_, a, b) => {
      expect([a, b].filter((n) => !lookalikesFull.interfaces.has(n))).toEqual(
        [],
      );
    });
  });

  it("compat leaves every interface declaration unchanged", () => {
    expect(compat.interfaces).toEqual(off.interfaces);
  });

  it("compat emits the classes full keeps and every mapper off emits", () => {
    expect(compat.classes).toEqual(full.classes);
    expect(compat.functions).toEqual(off.functions);
    expect(compat.classes.size).toBeLessThan(off.classes.size);
  });

  it("compat's duplicate mappers return what the winner's return", () => {
    const { outputText } = ts.transpileModule(
      compat.files.get("shapes/index.ts")!,
      { compilerOptions: { module: ts.ModuleKind.CommonJS } },
    );
    const mod: Record<string, (s: unknown) => unknown> = {};
    new Function("exports", "require", outputText)(mod, require);
    for (const [dup, winner, input] of [
      ["shapesSameB", "shapesSameA", { v: "x" }],
      ["shapesOneB", "shapesOneA", { u: "x" }],
      ["shapesTwinB", "shapesTwinA", { inner: [{ w: true }] }],
    ] as const) {
      for (const kind of ["ToTerraform", "ToHclTerraform"]) {
        expect(mod[dup + kind](input)).toEqual(mod[winner + kind](input));
      }
      expect(mod[dup + "ToHclTerraform"](input)).not.toEqual(
        mod[dup + "ToTerraform"](input),
      );
    }
  });

  it.each(["full", "compat"])(
    "%s imports a struct shared by top-level attributes once",
    async (mode) => {
      const { files } = await generate(mode, wide);
      expect(files.has("wide/index-structs/index.ts")).toBe(true);
      const names = files
        .get("wide/index.ts")!
        .match(/import \{([^}]*)\} from '\.\/index-structs/)![1]
        .split(",")
        .map((n) => n.trim());
      expect(names).toContain("WideSameA");
      expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    },
  );

  it("compat imports cdktn only into shards that use it", async () => {
    const { files } = await generate("compat", copied);
    const shards = [...files].filter(([f]) =>
      /^copied\/index-structs\/structs\d+\.ts$/.test(f),
    );
    expect(shards.length).toBeGreaterThan(1);
    const unused = shards
      .filter(([, src]) => src.includes("import * as cdktn"))
      .filter(
        ([, src]) => !src.replace("import * as cdktn", "").includes("cdktn."),
      )
      .map(([f]) => f);
    expect(unused).toEqual([]);
  });

  it("full merges recursive structs by their cycle shape", async () => {
    const { interfaces } = await generate("full", trees);
    const names = [
      "TreesA",
      "TreesANode",
      "TreesB",
      "TreesBNode",
      "TreesC",
      "TreesCNode",
    ];
    expect(names.filter((n) => interfaces.has(n))).toEqual([
      "TreesA",
      "TreesANode",
      "TreesC",
      "TreesCNode",
    ]);
  });

  it("full breaks name ties by code unit, not locale", async () => {
    const { interfaces } = await generate("full", cased);
    expect(["CasedXY", "CasedXy"].filter((n) => interfaces.has(n))).toEqual([
      "CasedXY",
    ]);
  });

  it("full keeps structs that differ only in an inner collection wrapper", async () => {
    const { interfaces } = await generate("full", wrappers);
    const kept = [
      "WrappersLists",
      "WrappersSets",
      "WrappersListsX",
      "WrappersSetsX",
    ];
    expect(kept.filter((n) => !interfaces.has(n))).toEqual([]);
  });

  it.each([
    ["fixture", fixture],
    ["trees", trees],
    ["attrs", attrs],
  ] as const)(
    "compat keeps every *Input getter type for %s",
    async (_, provider) => {
      const before = await inputGetterTypes(undefined, provider);
      const after = await inputGetterTypes("compat", provider);
      expect(after.size).toBeGreaterThan(0);
      expect(after).toEqual(
        new Map([...after.keys()].map((k) => [k, before.get(k)])),
      );
    },
  );

  it.each([
    ["full", "fixture", fixture, "dedup"],
    ["full", "lookalikes", lookalikes, "aws"],
    ["full", "wide", wide, "dedup"],
    ["full", "wrappers", wrappers, "dedup"],
    ["full", "trees", trees, "dedup"],
    ["compat", "fixture", fixture, "dedup"],
    ["compat", "lookalikes", lookalikes, "aws"],
    ["compat", "wide", wide, "dedup"],
    ["compat", "copied", copied, "dedup"],
    ["compat", "wrappers", wrappers, "dedup"],
    ["compat", "trees", trees, "dedup"],
    ["compat", "attrs", attrs, "dedup"],
  ] as const)(
    "%s output for %s type-checks",
    async (mode, _, provider, name) => {
      expect(await typeErrors(mode, provider, name)).toEqual([]);
    },
  );

  it("rejects an unknown mode", async () => {
    await expect(generate("bogus")).rejects.toThrow(
      'Unknown CDKTN_STRUCT_DEDUP_MODE "bogus" (expected "full" or "compat")',
    );
  });
});

// Runs `fn` with CDKTN_STRUCT_DEDUP_REGISTRY set to `file`.
async function withRegistry<T>(file: string, fn: () => Promise<T>): Promise<T> {
  const previous = process.env.CDKTN_STRUCT_DEDUP_REGISTRY;
  process.env.CDKTN_STRUCT_DEDUP_REGISTRY = file;
  try {
    return await fn();
  } finally {
    if (previous === undefined) delete process.env.CDKTN_STRUCT_DEDUP_REGISTRY;
    else process.env.CDKTN_STRUCT_DEDUP_REGISTRY = previous;
  }
}

// One resource across provider releases: v2 adds a shorter-named copy of the
// shape, v3 changes the owner's own shape, v4 gives `odd` that shape too.
const release = (owner: AttributeType, extra: string[], odd = "number") => {
  const r = new S()
    .listBlock({
      name: "long_name_a",
      block: leaf("v", owner),
      minItems: 0,
      maxItems: 9,
    })
    .listBlock({
      name: "long_name_b",
      block: leaf("v", "string"),
      minItems: 0,
      maxItems: 9,
    })
    .listBlock({
      name: "odd",
      block: leaf("v", odd as AttributeType),
      minItems: 0,
      maxItems: 9,
    });
  for (const name of extra) {
    r.listBlock({ name, block: leaf("v", "string"), minItems: 0, maxItems: 9 });
  }
  return schema({
    name: "dedup",
    provider: new S().build(),
    dataSources: {},
    resources: { rel: r.build() },
  });
};
const v1 = release("string", []);
const v2 = release("string", ["s"]);
const v3 = release("number", ["s"]);
const v4 = release("string", [], "string");

describe("CDKTN_STRUCT_DEDUP_REGISTRY", () => {
  let dir: string;
  let file: string;
  const read = () => fs.readFileSync(file, "utf8");
  const header = "# cdktn struct registry v1 registry.terraform.io/cdktf/dedup";
  // Owners are the structs that keep their classes; compat duplicates keep
  // only their interface and delegating mappers.
  const owners = (classes: Set<string>) =>
    [...classes]
      .filter((c) => c.endsWith("OutputReference"))
      .map((c) => c.slice(0, -"OutputReference".length))
      .sort();

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "registry-"));
    file = path.join(dir, "struct-registry.txt");
  });
  afterEach(() => fs.removeSync(dir));

  it("seeds a missing file without changing the output", async () => {
    const plain = await generate("compat", v1);
    const seeded = await withRegistry(file, () => generate("compat", v1));
    expect(seeded.files).toEqual(plain.files);
    expect(read()).toBe([header, ...owners(seeded.classes), ""].join("\n"));
    expect(fs.readdirSync(dir)).toEqual(["struct-registry.txt"]);
  });

  it("is not saved when writing the bindings fails", async () => {
    const save = jest
      .spyOn(CodeMaker.prototype, "save")
      .mockRejectedValueOnce(new Error("disk full"));
    try {
      await expect(
        withRegistry(file, () => generate("compat", v1)),
      ).rejects.toThrow("disk full");
    } finally {
      save.mockRestore();
    }
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it("round-trips unchanged", async () => {
    const first = await withRegistry(file, () => generate("compat", v1));
    const text = read();
    const second = await withRegistry(file, () => generate("compat", v1));
    expect(second.files).toEqual(first.files);
    expect(read()).toBe(text);
  });

  it.each(["compat", "full"])(
    "%s keeps an owner when a shorter name joins its shape",
    async (mode) => {
      await withRegistry(file, () => generate(mode, v1));
      const pinned = await withRegistry(file, () => generate(mode, v2));
      const fresh = await generate(mode, v2);
      expect(pinned.classes).toContain("RelLongNameAOutputReference");
      expect(pinned.classes).not.toContain("RelSOutputReference");
      // without the registry the shorter name takes over
      expect(fresh.classes).not.toContain("RelLongNameAOutputReference");
    },
  );

  it("re-elects only when the owner's own shape changes", async () => {
    await withRegistry(file, () => generate("compat", v1));
    await withRegistry(file, () => generate("compat", v2));
    const { classes } = await withRegistry(file, () => generate("compat", v3));
    expect(classes).toContain("RelLongNameAOutputReference");
    expect(classes).toContain("RelSOutputReference");
    expect(classes).not.toContain("RelLongNameBOutputReference");
  });

  it("only grows", async () => {
    const seen: string[][] = [];
    for (const v of [v1, v2, v3, v1]) {
      await withRegistry(file, () => generate("compat", v));
      seen.push(read().split("\n").slice(1, -1));
    }
    seen.reduce((prev, cur) => {
      expect(prev.filter((n) => !cur.includes(n))).toEqual([]);
      return cur;
    });
  });

  it.each(["compat", "full"])(
    "%s keeps two registered owners of one shape, and type-checks",
    async (mode) => {
      await withRegistry(file, () => generate(mode, v1));
      const { classes } = await withRegistry(file, () => generate(mode, v4));
      expect(classes).toContain("RelLongNameAOutputReference");
      expect(classes).toContain("RelOddOutputReference");
      expect(classes).not.toContain("RelLongNameBOutputReference");
      expect(
        await withRegistry(file, () => typeErrors(mode, v4, "dedup")),
      ).toEqual([]);
    },
  );

  it("serves only one provider", async () => {
    const other = release("number", []);
    const both = {
      ...v1,
      provider_schemas: {
        ...v1.provider_schemas,
        "registry.terraform.io/cdktf/other":
          other.provider_schemas!["registry.terraform.io/cdktf/dedup"],
      },
    };
    await expect(
      withRegistry(file, () => generate("compat", both)),
    ).rejects.toThrow(
      "CDKTN_STRUCT_DEDUP_REGISTRY serves one provider, but this run has 2",
    );
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  // The file records owners, not which owner each duplicate uses: once a
  // second owner takes on a group's shape, the group's duplicates follow the
  // shorter owner even though neither they nor their old owner changed.
  it("moves duplicates to a shorter owner that joins their group", async () => {
    const uses = ({ files }: Exports) =>
      files.get("rel/index.ts")!.match(/private _longNameB = new (\w+)/)![1];
    expect(uses(await withRegistry(file, () => generate("compat", v1)))).toBe(
      "RelLongNameAList",
    );
    expect(uses(await withRegistry(file, () => generate("compat", v4)))).toBe(
      "RelOddList",
    );
  });

  it("rejects a registry kept for another provider", async () => {
    const text =
      "# cdktn struct registry v1 registry.terraform.io/cdktf/other\n";
    fs.writeFileSync(file, text);
    await expect(
      withRegistry(file, () => generate("compat", v1)),
    ).rejects.toThrow(
      "is the struct registry for registry.terraform.io/cdktf/other, not registry.terraform.io/cdktf/dedup",
    );
    expect(read()).toBe(text);
  });

  it("requires a dedup mode", async () => {
    await expect(
      withRegistry(file, () => generate(undefined, v1)),
    ).rejects.toThrow(
      "CDKTN_STRUCT_DEDUP_REGISTRY is set but CDKTN_STRUCT_DEDUP_MODE is not",
    );
  });

  it.each([
    ["an unknown header", "# cdktn struct registry v2\nRelOdd\n", "line 1"],
    [
      "a header without a provider",
      "# cdktn struct registry v1\nRelOdd\n",
      "line 1",
    ],
    ["a line that is not a name", `${header}\nRel Odd\n`, ":2:"],
  ])("rejects %s and leaves the file alone", async (_, text, where) => {
    fs.writeFileSync(file, text);
    await expect(
      withRegistry(file, () => generate("compat", v1)),
    ).rejects.toThrow(where);
    expect(read()).toBe(text);
  });
});

// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  App,
  Fn,
  IForeignTokenResolver,
  IResolveContext,
  TerraformOutput,
  TerraformStack,
  Testing,
  Tokenization,
} from "../../src";
import { TestResource } from "../helper";
import { TestProvider } from "../helper/provider";

// A fake foreign token system: strings carry `${Foreign[TOKEN.n]}`, lists
// `#{Foreign[TOKEN.n]}` and numbers are plain sentinels registered by value.
// Each foreign token translates to a cdktn token via `values`.
const MARKER = /\$\{Foreign\[TOKEN\.(\d+)\]\}/g;
const LIST_MARKER = /^#\{Foreign\[TOKEN\.(\d+)\]\}$/;
const foreignNumbers = new Map<number, () => any>();
const values = new Map<string, () => any>();

const fakeResolver: IForeignTokenResolver = {
  claimsString: (s) => /\$\{Foreign\[TOKEN\.\d+\]\}/.test(s),
  claimsNumber: (n) => foreignNumbers.has(n),
  claimsList: (l) => l.length === 1 && LIST_MARKER.test(String(l[0])),
  resolve(value: any, _context: IResolveContext) {
    if (typeof value === "number") return foreignNumbers.get(value)!();
    if (Array.isArray(value)) {
      return values.get(LIST_MARKER.exec(value[0])![1])!();
    }
    // keep the literal text, swap only the claimed markers
    return value.replace(MARKER, (_: string, n: string) => values.get(n)!());
  },
};

const foreign = (n: number) => `\${Foreign[TOKEN.${n}]}`;

describe("foreign token resolver", () => {
  const outdir = fs.mkdtempSync(path.join(os.tmpdir(), "foreign-"));
  afterAll(() => fs.rmSync(outdir, { recursive: true, force: true }));
  let stack: TerraformStack;
  let res: TestResource;

  const synthValue = (value: any) => {
    const scope = new TerraformStack(stack.node.root, `s${++stackCounter}`);
    new TestProvider(scope, "provider", {});
    new TerraformOutput(scope, "out", { value });
    return JSON.parse(Testing.synth(scope)).output.out.value;
  };
  let stackCounter = 0;

  beforeEach(() => {
    values.clear();
    foreignNumbers.clear();
    stack = new TerraformStack(Testing.app(), "stack");
    new TestProvider(stack, "provider", {});
    res = new TestResource(stack, "res", { name: "res" });
    // foreign token 1 -> cdktn string, 2 -> cdktn list, 3 -> cdktn variable
    values.set("1", () => res.stringValue);
    values.set("2", () => res.listValue);
    foreignNumbers.set(424242, () => res.numericValue);
    Tokenization.registerForeignTokenResolver(fakeResolver);
  });

  afterEach(() => {
    Tokenization.unregisterForeignTokenResolver(fakeResolver);
  });

  test("plain attribute", () => {
    expect(synthValue(foreign(1))).toBe("${test_resource.res.string_value}");
  });

  test("inside a string with cdktn tokens and literals", () => {
    const mixed = `a-${foreign(1)}-b-${res.getStringAttribute("other")}-c`;
    expect(synthValue(mixed)).toBe(
      "a-${test_resource.res.string_value}-b-${test_resource.res.other}-c",
    );
  });

  test("a number", () => {
    expect(synthValue(424242)).toBe("${test_resource.res.numeric_value}");
  });

  test("a list", () => {
    expect(synthValue(["#{Foreign[TOKEN.2]}"])).toBe(
      "${test_resource.res.list_value}",
    );
  });

  test("inside Fn.upper the argument is an expression, not a quoted literal", () => {
    expect(synthValue(Fn.upper(foreign(1)))).toBe(
      "${upper(test_resource.res.string_value)}",
    );
  });

  test("inside Fn.join arguments, unclaimed ${ text stays literal", () => {
    expect(
      synthValue(
        Fn.join(",", [foreign(1), "pre-" + foreign(1), "lit${notatoken}"]),
      ),
    ).toBe(
      '${join(",", [test_resource.res.string_value, "pre-${test_resource.res.string_value}", "lit$${notatoken}"])}',
    );
  });

  test("a foreign list as a Fn argument", () => {
    expect(synthValue(Fn.join(",", ["#{Foreign[TOKEN.2]}"] as any))).toBe(
      '${join(",", test_resource.res.list_value)}',
    );
  });

  test("a foreign number as a Fn argument", () => {
    expect(synthValue(Fn.abs(424242))).toBe(
      "${abs(test_resource.res.numeric_value)}",
    );
  });

  test("unclaimed ${ text is untouched", () => {
    const text = "lit${notatoken}";
    const upper = Fn.upper(text);
    expect([synthValue(text), synthValue(upper)]).toEqual([
      "lit${notatoken}",
      '${upper("lit$${notatoken}")}',
    ]);
  });

  test("an unclaimed number and list pass through", () => {
    expect(synthValue(7)).toBe(7);
    expect(synthValue(["a", "b"])).toEqual(["a", "b"]);
  });

  test("cross-stack references between cdktn stacks are unchanged", () => {
    const app = Testing.stubVersion(new App({ stackTraces: false, outdir }));
    const origin = new TerraformStack(app, "Origin");
    new TestProvider(origin, "provider", {});
    const target = new TerraformStack(app, "Target");
    new TestProvider(target, "provider", {});
    const r = new TestResource(origin, "r", { name: "r" });
    // resolvers must return a stable token per foreign token (see docs)
    const stable = r.stringValue;
    values.set("1", () => stable);
    new TerraformOutput(target, "plain", { value: r.stringValue });
    new TerraformOutput(target, "viaForeign", { value: foreign(1) });
    app.synth();
    const out = JSON.parse(
      fs.readFileSync(
        path.resolve(app.outdir, "stacks", "Target", "cdk.tf.json"),
        "utf8",
      ),
    ).output;
    const expected =
      "${data.terraform_remote_state.cross-stack-reference-input-Origin.outputs.cross-stack-output-test_resourcerstring_value}";
    expect(out.plain.value).toBe(expected);
    expect(out.viaForeign.value).toBe(expected);
  });

  describe("a translation that is still claimed", () => {
    const cycling: IForeignTokenResolver = {
      claimsString: (s) => s === "FA" || s === "FB",
      claimsNumber: (n) => n === 1001 || n === 1002,
      claimsList: (l) => l[0] === "LIST",
      resolve(value: any) {
        if (typeof value === "number") return value === 1001 ? 1002 : 1001;
        // an equal copy is not the same reference, so it counts as a change
        if (Array.isArray(value)) return [...value];
        return value === "FA" ? "FB" : "FA";
      },
    };
    beforeEach(() => Tokenization.registerForeignTokenResolver(cycling));
    afterEach(() => Tokenization.unregisterForeignTokenResolver(cycling));
    const circular = /Unable to resolve object tree with circular reference/;

    test("is translated again", () => {
      values.set("1", () => foreign(4));
      values.set("4", () => res.stringValue);
      expect(synthValue(foreign(1))).toBe("${test_resource.res.string_value}");
    });

    test("a string cycle throws a circular reference error", () => {
      expect(() => synthValue("FA")).toThrow(circular);
      expect(() => synthValue(Fn.upper("FA"))).toThrow(circular);
    });

    test("a number cycle throws a circular reference error", () => {
      expect(() => synthValue(1001)).toThrow(circular);
    });

    test("a list returned as an equal copy throws a circular reference error", () => {
      expect(() => synthValue(["LIST"])).toThrow(circular);
    });

    test("a list returned as the same array is left as is", () => {
      const same: IForeignTokenResolver = {
        claimsString: () => false,
        claimsNumber: () => false,
        claimsList: (l) => l[0] === "SAME",
        resolve: (value: any) => value,
      };
      Tokenization.registerForeignTokenResolver(same);
      try {
        expect(synthValue(["SAME", "x"])).toEqual(["SAME", "x"]);
      } finally {
        Tokenization.unregisterForeignTokenResolver(same);
      }
    });
  });

  describe("registered on a stack", () => {
    const synthIn = (scope: TerraformStack, value: any) => {
      new TerraformOutput(scope, "scoped", { value });
      return JSON.parse(Testing.synth(scope)).output.scoped.value;
    };
    beforeEach(() => Tokenization.unregisterForeignTokenResolver(fakeResolver));

    test("translates values resolved in that stack", () => {
      stack.registerForeignTokenResolver(fakeResolver);
      expect(synthIn(stack, Fn.upper(foreign(1)))).toBe(
        "${upper(test_resource.res.string_value)}",
      );
    });

    test("leaves values in other stacks untouched", () => {
      stack.registerForeignTokenResolver(fakeResolver);
      expect(synthValue(foreign(1))).toBe("${Foreign[TOKEN.1]}");
    });

    test("is asked before a process-global resolver", () => {
      const literal: IForeignTokenResolver = {
        ...fakeResolver,
        resolve: () => "from-stack",
      };
      stack.registerForeignTokenResolver(literal);
      Tokenization.registerForeignTokenResolver(fakeResolver);
      expect(synthIn(stack, foreign(1))).toBe("from-stack");
      expect(synthValue(foreign(1))).toBe("${test_resource.res.string_value}");
    });
  });

  test("without a registered resolver foreign markers are plain text", () => {
    Tokenization.unregisterForeignTokenResolver(fakeResolver);
    expect(synthValue(foreign(1))).toBe("${Foreign[TOKEN.1]}");
    expect(synthValue(Fn.upper(foreign(1)))).toBe(
      '${upper("$${Foreign[TOKEN.1]}")}',
    );
  });
});

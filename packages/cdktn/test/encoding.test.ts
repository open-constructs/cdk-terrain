// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import {
  DefaultTokenResolver,
  IResolvable,
  IResolveContext,
  Lazy,
  StringConcat,
  Testing,
  Token,
  Tokenization,
} from "../src";
import { TokenString } from "../src/tokens/private/encoding";

class TestResolvable implements IResolvable {
  creationStack: string[];
  resolve(_context: IResolveContext) {}
  toString(): string {
    return "test";
  }

  constructor() {
    this.creationStack = [];
  }
}

test("extract one token", () => {
  const tokenString = TokenString.forString("${TfToken[TOKEN.0]}", false);
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);
  expect(splitTokens.firstToken).toEqual(resolvable);
});

test("extract literals and token", () => {
  const tokenString = TokenString.forString(
    "foo-${TfToken[TOKEN.0]}-bar",
    false,
  );
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);

  expect(splitTokens.tokens[0]).toEqual(resolvable);
  expect(splitTokens.literals).toEqual(
    expect.arrayContaining(["foo-", "-bar"]),
  );
});

test("extract escapes without tokens", () => {
  const tokenString = TokenString.forString("${10}", true);
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);

  expect(splitTokens.tokens).toHaveLength(0);
  expect(splitTokens.escapes).toEqual(expect.arrayContaining(["${", "}"]));
  expect(splitTokens.literals).toEqual(expect.arrayContaining(["10"]));
});

test("extract multiple escapes without tokens", () => {
  const tokenString = TokenString.forString('${"test-${10}"}', true);
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);

  expect(splitTokens.tokens).toHaveLength(0);
  expect(splitTokens.escapes).toEqual(
    expect.arrayContaining(["${", "${", "}", "}"]),
  );
  expect(splitTokens.literals).toEqual(
    expect.arrayContaining(['"test-', "10", '"']),
  );
});

test("extract escape sequences", () => {
  const tokenString = TokenString.forString(
    "${foo-${TfToken[TOKEN.0]}-bar}",
    true,
  );
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);

  expect(splitTokens.tokens[0]).toEqual(resolvable);
  expect(splitTokens.literals).toEqual(
    expect.arrayContaining(["foo-", "-bar"]),
  );
});

test("extract escape sequences followed directly by tokens", () => {
  const tokenString = TokenString.forString("${${TfToken[TOKEN.0]}-bar}", true);
  const resolvable = new TestResolvable();

  const splitTokens = tokenString.split(() => resolvable);

  expect(splitTokens.tokens[0]).toEqual(resolvable);
  expect(splitTokens.literals).toEqual(expect.arrayContaining(["-bar"]));
});

describe("number token tags", () => {
  // aws-cdk-lib (packages/aws-cdk-lib/core/lib/private/encoding.ts) decides
  // whether a number is one of its tokens by comparing the top 16 bits of the
  // double to 0xFBFF, taken as a (signed) int32 after a shift. Reproduced here
  // instead of depending on aws-cdk-lib.
  const AWS_CDK_DOUBLE_TOKEN_MARKER_BITS = 0xfbff << 16;
  const awsCdkIsEncodedNumberToken = (n: number): boolean => {
    const ints = new Uint32Array(new Float64Array([n]).buffer);
    return (ints[1] & 0xffff0000) === AWS_CDK_DOUBLE_TOKEN_MARKER_BITS;
  };

  test("the reproduced aws-cdk check recognises aws-cdk's own tag", () => {
    const ints = new Uint32Array(2);
    ints[0] = 5;
    ints[1] = AWS_CDK_DOUBLE_TOKEN_MARKER_BITS >>> 0;
    expect(awsCdkIsEncodedNumberToken(new Float64Array(ints.buffer)[0])).toBe(
      true,
    );
  });

  test("number list elements are not aws-cdk number tokens", () => {
    const [element] = Token.asNumberList(Lazy.anyValue({ produce: () => [1] }));
    expect(awsCdkIsEncodedNumberToken(element)).toBe(false);
    expect(Number.isNaN(element)).toBe(false);
  });

  test("scalar numbers and number lists round-trip independently", () => {
    const scalarToken = Lazy.anyValue({ produce: () => 7 });
    const listToken = Lazy.anyValue({ produce: () => [1, 2] });
    const scalar = Token.asNumber(scalarToken);
    const list = Token.asNumberList(listToken);

    expect(Tokenization.reverseNumber(scalar)).toBe(scalarToken);
    expect(Tokenization.reverseNumberList(list)).toBe(listToken);
    // a list element is not mistaken for a scalar and vice versa
    expect(Tokenization.reverseNumber(list[0])).toBeUndefined();
    expect(Tokenization.reverseNumberList([scalar])).toBeUndefined();
    expect(Token.isUnresolved(list)).toBe(true);
    expect(Token.isUnresolved(scalar)).toBe(true);
  });

  test("number lists resolve to the produced value", () => {
    const list = Token.asNumberList(Lazy.anyValue({ produce: () => [1, 2] }));
    expect(
      Tokenization.resolve(list, {
        scope: Testing.app(),
        resolver: new DefaultTokenResolver(new StringConcat()),
      }),
    ).toEqual([1, 2]);
  });
});

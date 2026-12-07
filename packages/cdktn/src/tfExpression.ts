// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IResolvable, IResolveContext } from "./tokens/resolvable";
import { ForeignTokenResolvers } from "./tokens/private/foreign-token-resolvers";
import { Intrinsic } from "./tokens/private/intrinsic";
import { Tokenization, Token } from "./tokens/token";
import { App } from "./app";
import { TerraformStack } from "./terraform-stack";
import type { TerraformElement } from "./terraform-element";
import { ITerraformDependable } from "./terraform-dependable";
import { Construct } from "constructs";
import {
  escapeTemplateSequences,
  quotedStringKey,
  quotedStringKeyFragment,
} from "./hcl/quoted-string-key";
import { crossStackReferenceWithHostedStack } from "./errors";

const TERRAFORM_IDENTIFIER_REGEX = /^[_a-zA-Z][_a-zA-Z0-9]*$/;

/**
 * True when the string is exactly one token with no literal text around it.
 * @param str The string to inspect
 * @returns Whether the string is a single token
 */
function isSingleToken(str: string): boolean {
  const tokenList = Tokenization.reverseString(str);
  return (
    tokenList.literals.length === 0 &&
    tokenList.escapes.length === 0 &&
    tokenList.tokens.length + tokenList.intrinsic.length === 1
  );
}

/**
 * Base class for Terraform expression tokens, with helpers that render resolved arguments as Terraform syntax.
 */
class TFExpression extends Intrinsic implements IResolvable {
  protected resolveExpressionPart(context: IResolveContext, arg: any): string {
    // Quoting is decided from the ORIGINAL arg, so a foreign token has to be
    // translated into cdktn tokens before it is inspected.
    arg = ForeignTokenResolvers.translate(arg, context);
    const prevSuppressKeyEscaping = context.suppressKeyTemplateEscaping;
    context.suppressKeyTemplateEscaping = true;
    try {
      const resolvedArg = context.resolve(arg);
      if (Tokenization.isResolvable(arg)) {
        // A resolvable arg (e.g. `cdktn.Token.nullValue()`, an IResolvable
        // wrapping `null` - see Token.nullValue()/Token.asAny()) can itself
        // resolve to `null`/`undefined`. Collapse that to the literal "null"
        // string too, for the exact same reason as the plain-null/undefined
        // branch further down: Array.prototype.join() (used by callers like
        // FunctionCall.resolve()) treats a `null`/`undefined` array ELEMENT as
        // an empty string, silently dropping the argument instead of
        // rendering the Terraform `null` keyword. Without this, only a
        // literal JS `null`/`undefined` argument rendered correctly - a
        // resolvable token that resolves to `null` (the only way to pass an
        // explicit `null` in a jsii-typed fixed position, since jsii can't
        // express a literal `null` parameter type) silently vanished instead.
        if (resolvedArg === null || resolvedArg === undefined) {
          return "null";
        }
        // A resolvable can itself resolve to a plain (unencoded) array/object
        // rather than an already-rendered string - e.g. a manually-constructed
        // whole-collection token like `cdktn.Token.asAny([true, false])`
        // (exactly the shape a jsii-typed `Array<boolean | cdktn.IResolvable>
        // | cdktn.IResolvable` provider-function parameter now accepts - see
        // provider-function-model.ts). Format it the same bracket/brace way
        // the plain array/object branches below do, recursing on
        // `resolvedArg`'s own elements (NOT `arg`'s - `arg` is the resolvable
        // wrapper itself, not indexable/keyable). Without this, the array
        // branch below is unreachable for a resolvable arg (this `if` already
        // returned), so the raw array/object fell straight through to the
        // plain `return resolvedArg` at the bottom - relying on the caller's
        // `Array.prototype.join()` (FunctionCall.resolve() et al.) to
        // stringify it, which drops an array's brackets/spacing (renders
        // `true,false` instead of `[true, false]`) and, for an object, would
        // produce the useless literal string `[object Object]`.
        if (Array.isArray(resolvedArg)) {
          return `[${resolvedArg
            .map((item) => this.resolveArg(context, item))
            .join(", ")}]`;
        }
        if (typeof resolvedArg === "object") {
          return `{${Object.keys(resolvedArg)
            .map(
              (key) =>
                `${this.resolveObjectKey(context, key)} = ${this.resolveArg(context, resolvedArg[key])}`,
            )
            .join(", ")}}`;
        }
        return resolvedArg;
      }
      if (Array.isArray(resolvedArg)) {
        return `[${resolvedArg
          .map((_, index) => this.resolveArg(context, arg[index]))
          .join(", ")}]`;
      }

      if (typeof resolvedArg === "object" && resolvedArg !== null) {
        // Use arg's own keys, not resolvedArg's: context.resolve() deep-resolves
        // object keys too, replacing a token placeholder with its resolved
        // reference text and dropping the `${...}` wrapper, so resolvedArg's
        // keys no longer look like tokens and no longer match `arg`'s.
        // context.resolve() also drops undefined-valued entries (mirroring
        // JSON.stringify), so filter those out here to match resolvedArg's keys.
        // A resolvable value (e.g. Lazy.anyValue()) only reveals `undefined`
        // once resolved, so resolve the value - not just check `arg[key]` - to
        // detect it.
        return `{${Object.keys(arg)
          .filter((key) => context.resolve(arg[key]) !== undefined)
          .map(
            (key) =>
              `${this.resolveObjectKey(context, key)} = ${this.resolveArg(context, arg[key])}`,
          )
          .join(", ")}}`;
      }

      // A literal `null`/`undefined` argument (e.g. a fixed-arity provider
      // function positional slot the caller intentionally left empty) must be
      // rendered as the Terraform `null` keyword. Without this, `resolvedArg`
      // stays `null`/`undefined` and Array.prototype.join() (used by callers
      // like FunctionCall.resolve()) silently collapses it to an empty string,
      // shifting/dropping the argument instead of rendering `null`.
      if (resolvedArg === null || resolvedArg === undefined) {
        return "null";
      }

      return resolvedArg;
    } finally {
      context.suppressKeyTemplateEscaping = prevSuppressKeyEscaping;
    }
  }

  protected resolveArg(context: IResolveContext, arg: any): string {
    // see resolveExpressionPart
    arg = ForeignTokenResolvers.translate(arg, context);
    const resolvedArg = context.resolve(arg);

    if (typeof arg === "string") {
      const str = this.resolveString(arg, resolvedArg);
      // When Token.asString() is used on an object, str will be the object and needs to be resolved differently
      // This happens for example in MapTerraformIterator#_getForEachExpression and can cause issues like #3540
      if (typeof str !== "string") {
        return this.resolveExpressionPart(context, str);
      }
      return str;
    }

    return this.resolveExpressionPart(context, arg);
  }

  // An object key built from a token (e.g. `{[res.id]: "v"}`) is a JS string
  // holding the token's placeholder by the time it reaches here, and reads
  // identically to a literal key unless we check for the placeholder.
  // HCL has no object-key interpolation syntax, so a token key can only be
  // expressed as a parenthesised key expression, e.g. `(resource.id) = "v"`.
  private resolveObjectKey(context: IResolveContext, key: string): string {
    const tokenList = Tokenization.reverseString(key);
    const hasToken = tokenList.tokens.length + tokenList.intrinsic.length > 0;

    if (!hasToken) {
      return quotedStringKey(key);
    }

    return `(${this.resolveTokenKey(context, key)})`;
  }

  // A mixed literal/token key (e.g. `{[`prefix-${res.id}`]: "v"}`) must stay a
  // key expression, not go through resolveArg()'s resolveString(), which
  // escapes a literal fragment for use as a Terraform *value* (only `\n` and
  // `${`) rather than as a quoted-string *key* (which also needs quotes and
  // backslashes escaped).
  protected resolveTokenKey(context: IResolveContext, key: string): string {
    const tokenList = Tokenization.reverseString(key);

    // A key that is only a token (no literal fragments) is a bare reference
    // expression, not a quoted string - e.g. `(resource.id) = "v"`.
    if (isSingleToken(key)) {
      return context.resolve(key);
    }

    const joinResult = tokenList.join({
      join: (left, right) => {
        const leftTokens = Tokenization.reverse(left);
        const leftTokenList = Tokenization.reverseString(left);
        const rightTokens = Tokenization.reverse(right);

        const leftTokenCount =
          leftTokenList.intrinsic.length + leftTokenList.tokens.length;

        let leftValue = left;

        if (leftTokenList.literals.length === 1 && leftTokenCount === 0) {
          leftValue = quotedStringKeyFragment(left);
        }

        if (leftTokenList.literals.length === 0 && leftTokenCount === 1) {
          leftValue = `\${${leftTokens[0]}}`;
        }

        const rightValue =
          rightTokens.length === 0
            ? quotedStringKeyFragment(right)
            : `\${${rightTokens[0]}}`;

        return `${leftValue}${rightValue}`;
      },
    });

    return `"${joinResult}"`;
  }

  /**
   * Escape string removes characters from the string that are not allowed in Terraform or JSON
   * It must only be used on non-token values
   */
  protected escapeString(str: string) {
    return str
      .replace(/\n/g, "\\n") // escape newlines
      .replace(/\${/g, "$$${") // escape ${ to $${
      .replace(/(?<!%)%\{/g, () => "%%{"); // escape %{ to %%{, leaving an already escaped %%{ alone
  }

  private resolveString(str: string, resolvedArg: any) {
    const tokenList = Tokenization.reverseString(str);
    const numberOfTokens = tokenList.tokens.length + tokenList.intrinsic.length;

    // String literal
    if (numberOfTokens === 0) {
      return resolvedArg !== `"` &&
        resolvedArg.startsWith('"') &&
        resolvedArg.endsWith('"')
        ? this.escapeString(resolvedArg)
        : `"${this.escapeString(resolvedArg)}"`;
    }

    // Only a token reference
    if (
      tokenList.literals.length === 0 &&
      tokenList.escapes.length === 0 &&
      numberOfTokens === 1
    ) {
      return resolvedArg;
    }

    // String literal + token reference combination
    const joinResult = tokenList.join({
      join: (left, right) => {
        const leftTokens = Tokenization.reverse(left);
        const leftTokenList = Tokenization.reverseString(left);
        const rightTokens = Tokenization.reverse(right);

        const leftTokenCount =
          leftTokenList.intrinsic.length + leftTokenList.tokens.length;

        // if left is mixed, needs to be left alone (because it's a result of a previous join iteration)
        let leftValue = left;

        // if left is a string literal, then we need to escape it
        if (leftTokenList.literals.length === 1 && leftTokenCount === 0) {
          leftValue = this.escapeString(left);
        }

        // if left is only a token, needs to be wrapped as terraform expression
        if (leftTokenList.literals.length === 0 && leftTokenCount === 1) {
          leftValue = `\${${leftTokens[0]}}`;
        }

        const rightValue =
          rightTokens.length === 0
            ? this.escapeString(right)
            : `\${${rightTokens[0]}}`;

        return `${leftValue}${rightValue}`;
      },
    });

    return joinResult !== `"` &&
      joinResult.startsWith('"') &&
      joinResult.endsWith('"')
      ? joinResult
      : `"${joinResult}"`;
  }
}

/**
 * Expression that renders a string as literal text: `${` and `%{` are escaped
 * so Terraform does not read them as a template, and inside an expression the
 * text is also escaped as an HCL quoted string literal.
 */
class RawString extends TFExpression {
  constructor(private readonly str: string) {
    super(str);
  }

  public resolve(context: IResolveContext) {
    // rawString is literal text by contract, so %{ is escaped even when it
    // already reads %%{ (like ${ becomes $${ and $${ becomes $$${).
    // Outside an expression the value is a JSON string, which Terraform reads
    // as a template: the JSON serializer handles quotes and control characters.
    if (!context.suppressBraces) {
      return escapeTemplateSequences(this.str);
    }
    // Inside an expression it is an HCL quoted string literal: the same
    // escaping as a quoted object key (quotes, backslashes, control characters,
    // and ${ and %{ unconditionally).
    return quotedStringKey(this.str);
  }
}

/**
 * Wraps a string so it is rendered as an escaped Terraform string literal
 * @param str The string to escape
 * @returns A resolvable that renders the escaped string
 */
export function rawString(str: string): IResolvable {
  return new RawString(str);
}

/**
 * Expression referencing a Terraform identifier. When resolved in a stack other than its origin stack, it is
 * rendered as a cross-stack reference instead.
 */
class Reference extends TFExpression {
  /**
   * A single reference could be used in multiple stacks,
   * e.g. if we expose the ref directly or as token on the stack.
   * We need to store the identifier for each stack,
   * so that the resolved identifier string matches the stack it's resolved in.
   */
  private crossStackIdentifier: Record<string, string> = {};
  constructor(
    private readonly identifierSource: string | (() => string),
    private originStack?: TerraformStack,
    private readonly element?: TerraformElement,
  ) {
    super(typeof identifierSource === "function" ? "<lazy>" : identifierSource);
  }

  /**
   * Computed on each access so a logical id override made after the
   * reference was taken still applies.
   */
  private get identifier(): string {
    return typeof this.identifierSource === "function"
      ? this.identifierSource()
      : this.identifierSource;
  }

  public resolve(context: IResolveContext): string {
    // We check for cross stack references on preparation, setting a new identifier
    const resolutionStack = TerraformStack.of(context.scope);
    const stackName = resolutionStack.toString();
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;

    if (context.preparing) {
      // Cross stack reference
      if (this.originStack && this.originStack !== resolutionStack) {
        // The id becomes part of the cross-stack output's construct id.
        this.element?._lockLogicalId(
          "a cross-stack reference (it names the generated cross-stack output)",
        );
        if (this.originStack._isHosted || resolutionStack._isHosted) {
          throw crossStackReferenceWithHostedStack(
            this.originStack.node.path,
            resolutionStack.node.path,
          );
        }
        const app = App.of(this.originStack);
        const csr = app.crossStackReference(
          this.originStack,
          resolutionStack,
          this.identifier,
        );

        this.crossStackIdentifier[stackName] = csr;
      }
    }

    // If this is a cross stack reference we will resolve to a reference within this stack.
    if (this.crossStackIdentifier[stackName]) {
      return suppressBraces
        ? this.crossStackIdentifier[stackName]
        : `\${${this.crossStackIdentifier[stackName]}}`;
    }

    return suppressBraces ? this.identifier : `\${${this.identifier}}`;
  }
}

/**
 * Creates a reference to a Terraform identifier, e.g. `aws_instance.web.id`
 * @param identifier The Terraform identifier to reference, or a function computing it when resolved
 * @param stack The stack the referenced identifier belongs to, used to detect cross-stack references
 * @param element The element owning the identifier, whose logical id is locked when a cross-stack reference consumes it
 * @returns A resolvable that renders the reference
 */
export function ref(
  identifier: string | (() => string),
  stack?: TerraformStack,
  element?: TerraformElement,
): IResolvable {
  return new Reference(identifier, stack, element);
}

/**
 * marks the argument as being used in a terraform expression
 * @deprecated
 */
export function insideTfExpression(arg: any) {
  return arg;
}

/**
 * Expression accessing properties, indices or splats (`[*]`) on a target, e.g. `target.prop[0]`.
 */
class PropertyAccess extends TFExpression {
  constructor(
    private target: Expression,
    private args: Expression[],
  ) {
    super({ target, args });
  }

  public resolve(context: IResolveContext): string {
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;

    const serializedArgs = this.args
      .map((arg) => {
        if (arg === `*`) {
          return "[*]";
        }

        const a = this.resolveArg(context, arg);
        const isPlainString =
          typeof arg === "string" && TERRAFORM_IDENTIFIER_REGEX.test(arg);
        const isPlainNumber =
          typeof arg === "number" && !Token.isUnresolved(arg);

        if (isPlainString || isPlainNumber) {
          return `.${arg}`;
        }

        return `[${a}]`;
      }) // property access
      .join("");

    const targetExpr =
      Construct.isConstruct(this.target) && "fqn" in this.target
        ? this.target.fqn
        : this.resolveArg(context, this.target);

    const expr = `${targetExpr}${serializedArgs}`;

    return suppressBraces ? expr : `\${${expr}}`;
  }
}

/**
 * Creates a property access expression, e.g. `target.prop[0]`
 * @param target The expression to access properties on
 * @param args The property names, indices or `*` (splat) to access, in order
 * @returns A resolvable that renders the property access
 */
export function propertyAccess(target: Expression, args: Expression[]) {
  return new PropertyAccess(target, args) as IResolvable;
}

/**
 * Index access on an instance-expanded (`for_each`/`count`) address, always
 * rendered in bracket form: `res["key"]`, `res[0]` or `res[<expression>]`.
 * PropertyAccess renders identifier-like strings and plain numbers as
 * `.key`/`.0`, which Terraform rejects for a `for_each` resource.
 */
class IndexAccess extends TFExpression {
  constructor(
    private target: Expression,
    private key: Expression,
  ) {
    super({ target, key });
  }

  // A lone token may resolve to an expression (`${var.k}`, used bare) or to a
  // plain literal (a Lazy producing "k"), which must be quoted.
  private singleTokenKey(context: IResolveContext, key: string): string {
    context.suppressBraces = false;
    const resolved = context.resolve(key);
    context.suppressBraces = true;
    if (typeof resolved !== "string") {
      return this.resolveArg(context, key);
    }
    const whole = /^\$\{([^]*)\}$/.exec(resolved);
    if (whole && !whole[1].includes("${")) {
      return whole[1];
    }
    return quotedStringKey(resolved, true);
  }

  public resolve(context: IResolveContext): string {
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;

    const targetExpr =
      Construct.isConstruct(this.target) && "fqn" in this.target
        ? this.target.fqn
        : this.resolveArg(context, this.target);
    // A literal key is a quoted-string literal; a key mixing literals and
    // tokens is split into fragments so a literal `${` stays escaped.
    let key: string;
    if (typeof this.key === "string" && !Token.isUnresolved(this.key)) {
      key = quotedStringKey(this.key);
    } else if (typeof this.key === "string" && isSingleToken(this.key)) {
      key = this.singleTokenKey(context, this.key);
    } else if (typeof this.key === "string") {
      key = this.resolveTokenKey(context, this.key);
    } else {
      key = this.resolveArg(context, this.key);
    }
    const expr = `${targetExpr}[${key}]`;

    return suppressBraces ? expr : `\${${expr}}`;
  }
}

/**
 * Creates an index access expression like `aws_x.y["key"]` or `aws_x.y[0]`
 * @param target The instance-expanded address to index
 * @param key The instance key: a string, a number or an expression
 * @returns A resolvable that renders the index access
 */
export function indexAccess(target: Expression, key: Expression) {
  return new IndexAccess(target, key) as IResolvable;
}

/**
 * Expression rendering a Terraform conditional, e.g. `condition ? trueValue : falseValue`.
 */
class ConditionalExpression extends TFExpression {
  constructor(
    private condition: Expression,
    private trueValue: Expression,
    private falseValue: Expression,
  ) {
    super({ condition, trueValue, falseValue });
  }

  public resolve(context: IResolveContext): string {
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;

    const condition = this.resolveArg(context, this.condition);
    const trueValue = this.resolveArg(context, this.trueValue);
    const falseValue = this.resolveArg(context, this.falseValue);

    const expr = `${condition} ? ${trueValue} : ${falseValue}`;

    return suppressBraces ? expr : `\${${expr}}`;
  }
}

/**
 * creates an expression like `true ? 1 : 0`
 */
export function conditional(
  condition: Expression,
  trueValue: Expression,
  falseValue: Expression,
) {
  return new ConditionalExpression(condition, trueValue, falseValue);
}

// https://developer.hashicorp.com/terraform/language/expressions/operators
export type Operator =
  | "!"
  | "-"
  | "*"
  | "/"
  | "%"
  | "+"
  | ">"
  | ">="
  | "<"
  | "<="
  | "=="
  | "!="
  | "&&"
  | "||";

/**
 * Base class for Operator Expressions
 * @internal
 */
export class OperatorExpression extends TFExpression {
  constructor(
    private operator: Operator,
    private left: Expression,
    private right?: Expression, // optional for ! and - operator
  ) {
    super({ operator, leftValue: left, rightValue: right });
  }

  public resolve(context: IResolveContext): string {
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;

    const left = this.resolveArg(context, this.left);
    const right =
      this.right !== undefined
        ? this.resolveArg(context, this.right)
        : undefined;

    let expr: string;
    switch (this.operator) {
      case "!": {
        expr = `!${left}`; // no braces needed as ! has highest precedence
        break;
      }
      case "-": {
        if (right !== undefined) {
          // subtraction
          expr = `(${left} - ${right})`;
        } else {
          // negation
          expr = `-${left}`; // no braces needed as - has highest precedence
        }
        break;
      }
      default: {
        expr = `(${left} ${this.operator} ${right})`;
      }
    }

    return suppressBraces ? expr : `\${${expr}}`;
  }
}

/**
 * Expression rendering a Terraform function call, e.g. `name(arg1, arg2)`. Records the function's usage on the
 * stack it is resolved in.
 */
class FunctionCall extends TFExpression {
  constructor(
    private name: string,
    private args: Expression[],
  ) {
    super({ name, args });
  }

  public resolve(context: IResolveContext): string {
    // Recording here, at resolve time, is deliberate: a `Fn.*()`/
    // `TerraformProviderFunction.invoke()` call only produces a token: this
    // is the point where that token actually lands in a rendered stack, so
    // usage is attributed to the STACK whose synthesis is doing the
    // rendering - see `TerraformStack._usedFunctions` for why usage is
    // stack-owned rather than App-owned.
    //
    // `context.scope` IS the resolving TerraformStack for every
    // synth-driven resolve (App.synth, Testing.synth/synthHcl,
    // StackSynthesizer.synthesize all resolve elements with their owning
    // stack as scope), so `TerraformStack.isStack` is checked first as the
    // common case. `TerraformStack.of()` is a fallback for a scope that is
    // some other construct within a stack. If neither finds a stack (a
    // user-driven `Tokens.resolve()` call against a bare scope with no
    // stack in its ancestry), there is nowhere to record into - and nothing
    // would ever read it back to validate anyway - so recording is quietly
    // skipped rather than throwing.
    let stack: TerraformStack | undefined;
    if (TerraformStack.isStack(context.scope)) {
      stack = context.scope;
    } else {
      try {
        stack = TerraformStack.of(context.scope);
      } catch {
        stack = undefined;
      }
    }

    if (stack) {
      if (this.name.startsWith("provider::")) {
        stack._recordProviderFunctionUsage(this.name);
      } else {
        stack._recordFunctionUsage(this.name);
      }
    }

    const suppressBraces = context.suppressBraces;
    const originalIgnoreEscapes = context.ignoreEscapes;
    const originalWarnEscapes = context.warnEscapes;

    context.suppressBraces = true;
    context.ignoreEscapes = true;
    context.warnEscapes = true;

    const serializedArgs = this.args
      .map((arg) => this.resolveArg(context, arg))
      .join(", ");

    const expr = `${this.name}(${serializedArgs})`;

    context.ignoreEscapes = originalIgnoreEscapes;
    context.warnEscapes = originalWarnEscapes;

    return suppressBraces ? expr : `\${${expr}}`;
  }
}
/**
 * Creates a Terraform function call expression
 * @param name The function name, e.g. `join` or `provider::<provider>::<function>`
 * @param args The arguments passed to the function
 * @returns A resolvable that renders the function call
 */
export function call(name: string, args: Expression[]) {
  return new FunctionCall(name, args) as IResolvable;
}

export const FOR_EXPRESSION_KEY = ref("key");
export const FOR_EXPRESSION_VALUE = ref("val");

/**
 * https://developer.hashicorp.com/terraform/language/expressions/for
 */
class ForExpression extends TFExpression {
  constructor(
    private input: Expression,
    private valueExpression: Expression,
    private keyExpression?: Expression,
  ) {
    super({ input, valueExpression, keyExpression });
  }

  public resolve(context: IResolveContext): string {
    const suppressBraces = context.suppressBraces;
    context.suppressBraces = true;
    context.iteratorContext = "FOR_EXPRESSION";
    const key = this.resolveArg(context, FOR_EXPRESSION_KEY);
    const value = this.resolveArg(context, FOR_EXPRESSION_VALUE);
    const input = this.resolveArg(context, this.input);
    const valueExpr = this.resolveExpressionPart(context, this.valueExpression);

    let expr: string;
    if (this.keyExpression) {
      const keyExpr = this.resolveExpressionPart(context, this.keyExpression);

      expr = `{ for ${key}, ${value} in ${input}: ${keyExpr} => ${valueExpr} }`;
    } else {
      expr = `[ for ${key}, ${value} in ${input}: ${valueExpr}]`;
    }

    return suppressBraces ? expr : `\${${expr}}`;
  }
}

/**
 * Creates a for expression, used for advanced internal use cases (e.g. in the @cdktn/aws-adapter)
 * It is currently not possible to use this via JSII in other languages. Usually you might want to
 * use TerraformIterator instead.
 *
 * @param input the input for the expression e.g. a list or an object
 * @param valueExpression will express the value e.g. [ for i in &lt;input&gt; : &lt;valueExpression&gt; ]
 * @param keyExpression if set will return an object e.g. { for k,v in &lt;input&gt; : &lt;keyExpression&gt; => &lt;valueExpression&gt;}
 * @returns a for expression
 *
 * The variables for key (for maps) / index (for lists) and value that are valid in the key- and valueExpression
 * can be referenced by using these constants: FOR_EXPRESSION_KEY and FOR_EXPRESSION_VALUE.
 *
 * Currently nesting for expressions is not supported due to this simplification.
 *
 * Currently does not support filtering elements (if clause) or grouping results
 */
export function forExpression(
  input: Expression,
  valueExpression: Expression,
  keyExpression?: Expression,
) {
  return new ForExpression(
    input,
    valueExpression,
    keyExpression,
  ) as IResolvable;
}

/**
 * Expression rendering the fully qualified name of a dependable, for use in `depends_on`.
 */
class Dependable extends TFExpression {
  constructor(private dependable: ITerraformDependable) {
    super(dependable);
  }

  public resolve(context: IResolveContext): string {
    context.suppressBraces = true;

    return this.dependable.fqn;
  }
}
/**
 * Creates a token referencing a dependable by its fully qualified name
 * @param dependable The dependable to reference
 * @returns A string token that resolves to the dependable's fully qualified name
 */
export function dependable(dependable: ITerraformDependable): string {
  return Token.asString(new Dependable(dependable));
}

export type Expression =
  | Reference
  | FunctionCall
  | PropertyAccess
  | ConditionalExpression
  | OperatorExpression
  | Dependable
  | ForExpression
  | string
  | string[]
  | number
  | boolean
  | IResolvable
  | { [key: string]: any }
  | null
  | any // ultimately any valid Terraform type can be used as an expression
  | any[];

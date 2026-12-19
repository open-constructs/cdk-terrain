// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { version } from "../package.json";
import { Construct, ConstructOrder, IConstruct, Node } from "constructs";
import { resolve } from "./_tokens";
import { ESCAPE_LITERAL_TEMPLATE_KEYS } from "./features";
import { escapeLiteralTemplateKeyText } from "./tokens/private/encoding";
import { Tokenization } from "./tokens/token";
import { IForeignTokenResolver } from "./tokens/resolvable";
import { ForeignTokenResolvers } from "./tokens/private/foreign-token-resolvers";

import { TerraformElement } from "./terraform-element";
import { deepMerge } from "./util";
import { TerraformProvider } from "./terraform-provider";
import { LocalBackend } from "./backends/local-backend";
import { ref } from "./tfExpression";
import { TerraformOutput } from "./terraform-output";
import { TerraformRemoteState } from "./terraform-remote-state";
import { makeUniqueId } from "./private/unique";
import { IStackSynthesizer } from "./synthesize/types";
import { StackSynthesizer } from "./synthesize/synthesizer";

/**
 * Recursively escapes literal template sequences in plain-object keys while leaving
 * `undefined` deletion markers, arrays' elements structure, and `IResolvable` values intact.
 */
function escapePlainObjectKeys(value: any): any {
  if (value == null || typeof value !== "object") {
    return value;
  }
  if (Tokenization.isResolvable(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(escapePlainObjectKeys);
  }
  if (Object.prototype.toString.call(value) !== "[object Object]") {
    return value;
  }
  const out: Record<string, any> = {};
  for (const [key, val] of Object.entries(value)) {
    out[escapeLiteralTemplateKeyText(key)] = escapePlainObjectKeys(val);
  }
  return out;
}

const STACK_SYMBOL = Symbol.for("cdktf/TerraformStack");
const STACK_HOST_SYMBOL = Symbol.for("cdktn/TerraformStackHost");
import {
  ValidateFunctionVersionSupport,
  ValidateProviderFunctionTargetSupport,
  ValidateProviderPresence,
} from "./validations";
import { App } from "./app";
import { TerraformBackend } from "./terraform-backend";
import { TerraformResourceTargets } from "./terraform-resource-targets";
import { TerraformResource } from "./terraform-resource";
import {
  renderDatasource,
  renderEphemeral,
  renderModule,
  renderMoved,
  renderOutput,
  renderProvider,
  renderResource,
  renderTerraform,
  renderLocals,
  renderVariable,
  renderImport,
  cleanForMetadata,
} from "./hcl/render";
import {
  hostedStackAlreadyAttached,
  hostedStackInvalidHost,
  noStackForConstruct,
  stackContainsDisallowedChar,
  stackHasCircularDependency,
  stackIdContainsWhitespace,
  stackValidationFailure,
  prepareDidNotConverge,
} from "./errors";

type StackIdentifier = string;
type OutputIdMap =
  | { [constructId: string]: string }
  | { [stackOrConstructId: string]: OutputIdMap };

export interface TerraformStackMetadata {
  readonly stackName: string;
  readonly version: string;
  readonly backend: string;
  readonly cloud?: string;
}

/**
 * Throws if the stack id contains a glob character (`*`, `?`, `[`, `]`, `{`, `}` or `!`)
 * @param str Stack id to check
 */
function throwIfIdIsGlobCharacter(str: string): void {
  ["*", "?", "[", "]", "{", "}", "!"].forEach((char) => {
    if (str.includes(char)) {
      throw stackContainsDisallowedChar(str, char);
    }
  });
}

/**
 * Throws if the stack id contains whitespace
 * @param str Stack id to check
 */
function throwIfIdContainsWhitespace(str: string): void {
  if (/\s/.test(str)) {
    throw stackIdContainsWhitespace(str);
  }
}

/**
 * A unit of deployment that synthesizes to its own Terraform configuration and working directory, with its own
 * backend and state. Resources, providers and other Terraform elements are defined within a stack.
 */
export class TerraformStack extends Construct {
  private readonly rawOverrides: any = {};
  private cdktfVersion: string;
  /**
   * The foreign construct this stack is hosted by, if any. See `attachToHost`.
   */
  private _host?: IConstruct;
  private crossStackOutputs: Record<StackIdentifier, TerraformOutput> = {};
  private crossStackDataSources: Record<StackIdentifier, TerraformRemoteState> =
    {};
  public synthesizer: IStackSynthesizer;
  public dependencies: TerraformStack[] = [];
  public moveTargets: TerraformResourceTargets = new TerraformResourceTargets();

  /**
   * Terraform functions (`Fn.*`) and provider-defined
   * (`provider::<name>::<function>`) functions actually rendered while
   * resolving THIS stack's own elements during the current synthesis pass.
   *
   * Usage is stack-owned rather than App-owned: `ValidateFunctionVersionSupport`
   * / `ValidateProviderFunctionTargetSupport` are registered in this
   * constructor with the stack itself as scope, and `resolveTargetVersions`
   * walks context up FROM that scope - i.e. from the stack, not the App root.
   * Sibling stacks can therefore declare different `targetVersions` via
   * stack-level `node.setContext`, and a per-App-root usage record would let
   * one stack's usage be validated against a DIFFERENT stack's targets
   * (false positives/negatives depending on which sibling happens to be
   * stricter). Keying usage by the stack that actually rendered it makes
   * each stack's validation see only its own usage, checked against its own
   * targets.
   *
   * Represents the CURRENT synthesis pass only, not the stack's whole
   * lifetime: `_runPreparingResolve` clears both sets at the start of every
   * pass, before re-discovering what that pass actually renders (see
   * `_recordFunctionUsage`/`_recordProviderFunctionUsage`, called from
   * `FunctionCall.resolve()` in `tfExpression.ts`).
   */
  private readonly _usedFunctions = new Set<string>();

  /**
   * See `_usedFunctions` - same per-stack, per-pass semantics, for
   * provider-defined (`provider::<name>::<function>`) function calls.
   */
  private readonly _usedProviderFunctions = new Set<string>();

  private readonly foreignTokenResolvers: IForeignTokenResolver[] = [];

  constructor(scope: Construct, id: string) {
    super(scope, id);

    throwIfIdIsGlobCharacter(id);
    throwIfIdContainsWhitespace(id);
    this.cdktfVersion = this.node.tryGetContext("cdktfVersion");
    // The output format comes from the manifest at synth time, see
    // StackSynthesizer.synthesize.
    this.synthesizer = new StackSynthesizer(
      this,
      process.env.CDKTF_CONTINUE_SYNTH_ON_ERROR_ANNOTATIONS !== undefined,
    );
    Object.defineProperty(this, STACK_SYMBOL, { value: true });
    this.node.addValidation(new ValidateProviderPresence(this));
    this.node.addValidation(new ValidateFunctionVersionSupport(this));
    this.node.addValidation(new ValidateProviderFunctionTargetSupport(this));
  }

  public static isStack(x: any): x is TerraformStack {
    return x !== null && typeof x === "object" && STACK_SYMBOL in x;
  }

  /**
   * Records that `functionName` (a `Fn.*` Terraform function) was rendered
   * while resolving one of this stack's elements during the current
   * synthesis pass. Called from `FunctionCall.resolve()` in `tfExpression.ts`
   * - see `_usedFunctions` for why usage is stack-owned.
   *
   * @internal
   */
  public _recordFunctionUsage(functionName: string): void {
    this._usedFunctions.add(functionName);
  }

  /**
   * Records that `fullName` (a `provider::<name>::<function>` call) was
   * rendered while resolving one of this stack's elements during the
   * current synthesis pass. Called from `FunctionCall.resolve()` in
   * `tfExpression.ts` - see `_usedFunctions` for why usage is stack-owned.
   *
   * @internal
   */
  public _recordProviderFunctionUsage(fullName: string): void {
    this._usedProviderFunctions.add(fullName);
  }

  /**
   * Returns the `Fn.*` Terraform function names rendered while resolving
   * this stack's elements during the current synthesis pass. Read by
   * `ValidateFunctionVersionSupport`.
   *
   * @internal
   */
  public _getUsedFunctions(): string[] {
    return Array.from(this._usedFunctions);
  }

  /**
   * Returns the `provider::<name>::<function>` calls rendered while
   * resolving this stack's elements during the current synthesis pass. Read
   * by `ValidateProviderFunctionTargetSupport`.
   *
   * @internal
   */
  public _getUsedProviderFunctions(): string[] {
    return Array.from(this._usedProviderFunctions);
  }

  /**
   * Registers a resolver for tokens created by another token system, scoped
   * to this stack: it applies only to values resolved in this stack, and
   * lives as long as the stack does.
   *
   * Resolvers registered on the stack are asked before the process-global
   * ones of `Tokenization.registerForeignTokenResolver`, in registration
   * order. Registering the same resolver object twice has no effect. Use this
   * when a resolver is created per stack or per synth, for example when
   * binding a hosted stack (see `attachToHost`), so registrations don't pile
   * up across synths in one process.
   *
   * @experimental
   */
  public registerForeignTokenResolver(resolver: IForeignTokenResolver): void {
    if (!this.foreignTokenResolvers.includes(resolver)) {
      this.foreignTokenResolvers.push(resolver);
    }
    ForeignTokenResolvers.enableScoped(TerraformStack.scopedResolvers);
  }

  /**
   * The resolvers registered on the stack that owns `scope`, found the way
   * `TerraformStack.of` finds it; none when `scope` is in no stack.
   */
  private static scopedResolvers(
    scope: IConstruct,
  ): readonly IForeignTokenResolver[] {
    for (let c: IConstruct | undefined = scope; c; c = c.node.scope) {
      const stack: TerraformStack | undefined = TerraformStack.isStack(c)
        ? c
        : (c as any)[STACK_HOST_SYMBOL];
      if (stack) return stack.foreignTokenResolvers;
    }
    return [];
  }

  /**
   * Hosts `stack` in a construct tree that is not owned by a cdktn `App`, for
   * example an aws-cdk `App` or `Stack`.
   *
   * After attaching, `TerraformStack.of(construct)` resolves to `stack` for
   * every construct under `host`, and `stack` collects its elements from the
   * whole host subtree instead of only from its own subtree: elements created
   * anywhere under `host` belong to it, except those under another
   * `TerraformStack` or another host. Logical ids of elements outside the
   * stack's own subtree, and of the stack itself, are derived from their path
   * relative to `host`, so they cannot collide.
   *
   * Context normally set by the cdktn `App` is not available in a foreign
   * tree: the stack's `cdktfVersion` defaults to the cdktn version unless the
   * tree sets the `cdktfVersion` context key. Other keys (`targetVersions`,
   * `cdktfJsonPath`, ...) keep their documented defaults when unset, and can
   * be set with `node.setContext` on the host or its ancestors.
   *
   * Aspects added to the host or to constructs under it are invoked on the
   * hosted elements. Aspects added above the host are not inherited, and
   * cross-stack references to or from a hosted stack are not supported yet.
   *
   * The stack must be a strict descendant of `host`, and `host` must not be
   * inside another TerraformStack. A host holds one stack.
   *
   * Exists for embedding a TerraformStack in other CDK construct trees, drive
   * its synthesis with `HostedSynthesis.synth`.
   *
   * @experimental
   * @returns the stack, for chaining
   */
  public static attachToHost(
    host: IConstruct,
    stack: TerraformStack,
  ): TerraformStack {
    if (
      TerraformStack.isStack(host) ||
      !stack.node.scopes.includes(host as Construct) ||
      host.node.scopes.some((s) => s !== host && TerraformStack.isStack(s))
    ) {
      throw hostedStackInvalidHost(stack.node.path, host.node.path);
    }
    const existing = (host as any)[STACK_HOST_SYMBOL] as
      TerraformStack | undefined;
    if (existing) {
      throw hostedStackAlreadyAttached(
        `The host '${host.node.path}'`,
        existing.node.path,
      );
    }
    if (stack._host) {
      throw hostedStackAlreadyAttached(
        `The stack '${stack.node.path}'`,
        stack._host.node.path,
      );
    }
    // The cdktn App sets this context key, a foreign tree has no such App.
    // A value the foreign tree provides itself wins.
    stack.cdktfVersion ??= version;
    Object.defineProperty(host, STACK_HOST_SYMBOL, { value: stack });
    stack._host = host;
    return stack;
  }

  /**
   * Whether `x` is a host of a TerraformStack, see `attachToHost`.
   *
   * @internal
   */
  public static _isHost(x: any): boolean {
    return x !== null && typeof x === "object" && STACK_HOST_SYMBOL in x;
  }

  /**
   * Whether this stack is hosted by a foreign construct, see `attachToHost`.
   *
   * @internal
   */
  public get _isHosted(): boolean {
    return this._host !== undefined;
  }

  /**
   * The root of the subtree this stack collects its elements from: the host
   * when hosted, otherwise the stack itself.
   *
   * @internal
   */
  public get _elementRoot(): IConstruct {
    return this._host ?? this;
  }

  /**
   * The constructs this stack owns, in tree order: the whole subtree of the
   * stack, or of its host when hosted. A hosted stack leaves out the subtrees
   * of other stacks and other hosts, as `terraformElements` does.
   *
   * @internal
   */
  public _ownedConstructs(
    order: ConstructOrder = ConstructOrder.PREORDER,
  ): IConstruct[] {
    if (!this._host) {
      return this.node.findAll(order);
    }
    const found: IConstruct[] = [];
    const visit = (c: IConstruct) => {
      if (order === ConstructOrder.PREORDER) found.push(c);
      for (const child of c.node.children) {
        if (!this._ownsSubtreeOf(child)) continue;
        visit(child);
      }
      if (order === ConstructOrder.POSTORDER) found.push(c);
    };
    visit(this._host);
    return found;
  }

  /**
   * Whether a hosted stack's traversal may descend into `child`: not into
   * another stack nor another host.
   *
   * @internal
   */
  public _ownsSubtreeOf(child: IConstruct): boolean {
    return (
      child === this ||
      !(TerraformStack.isStack(child) || TerraformStack._isHost(child))
    );
  }

  public static of(construct: IConstruct): TerraformStack {
    return _lookup(construct);

    /**
     * Walks up the construct tree from the given construct until it finds a TerraformStack
     * @param c Construct to start the search from
     * @returns The nearest enclosing TerraformStack
     */
    function _lookup(c: IConstruct): TerraformStack {
      if (TerraformStack.isStack(c)) {
        return c;
      }

      const hosted = (c as any)[STACK_HOST_SYMBOL];
      if (hosted) {
        return hosted;
      }

      const node = c.node;

      if (!node.scope) {
        let hint = "";
        if (construct.node.scope === c && App.isApp(c)) {
          // the scope of the originally passed construct equals the construct c
          // which has no scope (i.e. has no parent construct) and c is an App
          // and our construct is a Backend
          hint = `. You seem to have passed your root App as scope to a construct. Pass a stack (inheriting from TerraformStack) as scope to your construct instead.`;
        }

        throw noStackForConstruct(construct.node.path, hint);
      }

      return _lookup(node.scope);
    }
  }

  private findAll<T extends IConstruct>(
    predicate: (node: unknown) => node is T,
  ): T[] {
    if (this._host) {
      return this._ownedConstructs().filter(predicate);
    }

    const items: T[] = [];

    const visit = async (node: IConstruct) => {
      if (predicate(node)) {
        items.push(node);
      }

      for (const child of node.node.children) {
        visit(child);
      }
    };

    visit(this);

    return items;
  }

  public prepareStack() {
    // Ensure we have a backend configured
    this.ensureBackendExists();
    this._runPreparingResolve();
  }

  /**
   * The resolve-discovery half of `prepareStack()`, split out so entry
   * points that must NOT inject a backend (`Testing.synth`/`synthHcl` -
   * doing so would add an implicit local backend to snapshots that never
   * asked for one) can still run the part that discovers current-pass
   * provider-feature and Terraform-function usage.
   *
   * Clears this stack's own `_usedFunctions`/`_usedProviderFunctions` sets
   * first - this stack's per-pass epoch for Terraform-function usage.
   * Because the reset lives here, once per stack, every validation-enabled
   * entry point (`App.synth`, `Testing.synth`/`synthHcl`,
   * `StackSynthesizer.synthesize`) gets it for free just by calling
   * `prepareStack()`/`_runPreparingResolve()` - see `_usedFunctions` for why
   * usage is keyed by stack.
   *
   * Then deactivates every element's stale `resolve-discovered`
   * provider-feature registrations (see
   * `TerraformElement._resetResolveDiscoveredProviderFeatureUsage`) - so
   * usage from an earlier synthesis pass over this same stack can't survive
   * into this one - then resolves every element's `toTerraform()`, which is
   * what re-discovers this pass's actual usage (both provider-feature usage
   * via `markWriteOnlyAttribute`, and Terraform-function usage via
   * `FunctionCall.resolve()`, which records into `_recordFunctionUsage`/
   * `_recordProviderFunctionUsage` above). A preparing resolve run might
   * also add new resources to the stack, e.g. for cross stack references.
   * Cross-stack references stay sound even though this method skips THIS
   * stack's `ensureBackendExists()`: resolving one materializes the ORIGIN
   * stack's backend on demand (`registerIncomingCrossStackReference` calls
   * `fromStack.ensureBackendExists()` itself), so only the synthesizing
   * stack's own backend block is left uninjected - which is exactly what
   * the `Testing.synth`/`synthHcl` callers want.
   *
   * @internal
   */
  public _runPreparingResolve() {
    this._usedFunctions.clear();
    this._usedProviderFunctions.clear();
    this._preparedElements.clear();
    this._prepareNewElements();
  }

  /**
   * Elements already given their preparing resolve in the current pass.
   * Lets `App.synth` re-enter a stack that gained elements from another
   * stack's preparing resolve.
   */
  private readonly _preparedElements = new Set<TerraformElement>();

  /**
   * Fixpoint: an element's preparing resolve may create further elements
   * (cross-stack outputs, children made in toTerraform(), elements in other
   * stacks). Those get their own preparing resolve, until a pass creates
   * nothing new.
   *
   * @internal
   */
  public _prepareNewElements(): boolean {
    let didWork = false;
    for (let pass = 0; ; pass++) {
      const pending = terraformElements(this).filter(
        (e) => !this._preparedElements.has(e),
      );
      if (pending.length === 0) return didWork;
      if (pass >= MAX_PREPARE_PASSES) {
        throw prepareDidNotConverge(this.node.path, MAX_PREPARE_PASSES);
      }
      didWork = true;
      pending.forEach((e) => {
        this._preparedElements.add(e);
        e._resetResolveDiscoveredProviderFeatureUsage();
      });
      pending.forEach((e) => resolve(this, e.toTerraform(), true));
    }
  }

  public addOverride(path: string, value: any) {
    const parts = path.split(".");
    let curr: any = this.rawOverrides;

    while (parts.length > 1) {
      const key = parts.shift()!;

      // if we can't recurse further or the previous value is not an
      // object overwrite it with an object.
      const isObject =
        curr[key] != null &&
        typeof curr[key] === "object" &&
        !Array.isArray(curr[key]);
      if (!isObject) {
        curr[key] = {};
      }

      curr = curr[key];
    }

    const lastKey = parts.shift()!;
    curr[lastKey] = value;
  }

  public getLogicalId(tfElement: TerraformElement | Node): string {
    // wrap the allocation for future renaming support
    return this.allocateLogicalId(tfElement);
  }

  /**
   * Returns the naming scheme used to allocate logical IDs. By default, uses
   * the `HashedAddressingScheme` but this method can be overridden to customize
   * this behavior.
   *
   * @param tfElement The element for which the logical ID is allocated.
   */
  protected allocateLogicalId(tfElement: TerraformElement | Node): string {
    const node = TerraformElement.isTerraformElement(tfElement)
      ? tfElement.node
      : tfElement;
    const stack = TerraformElement.isTerraformElement(tfElement)
      ? tfElement.cdktfStack
      : this;

    // A hosted stack names every element relative to its host, so an element
    // inside the stack can never collide with a sibling outside of it.
    const stackIndex = node.scopes.indexOf((stack._host ?? stack) as Construct);

    const components = node.scopes.slice(stackIndex + 1).map((c) => c.node.id);
    return components.length > 0 ? makeUniqueId(components) : "";
  }

  public allProviders(): TerraformProvider[] {
    return this.findAll(TerraformProvider.isTerraformProvider);
  }

  public ensureBackendExists(): TerraformBackend {
    const backends = this.findAll(TerraformBackend.isBackend);
    return backends[0] || new LocalBackend(this, {});
  }

  public toHclTerraform(): { [key: string]: any } {
    const metadata: TerraformStackMetadata = {
      version: this.cdktfVersion,
      stackName: this.node.id,
      backend: "local", // overwritten by backend implementations if used
      cloud: undefined, // overwritten by cloud and remote backend implementations
      ...(Object.keys(this.rawOverrides).length > 0
        ? { overrides: { stack: Object.keys(this.rawOverrides) } }
        : {}),
    };

    const { elements, fragments } = renderUntilStable(this, (e) =>
      resolve(this, e.toHclTerraform()),
    );

    const metadatas = elements.map((e) => resolve(this, e.toMetadata()));
    for (const meta of metadatas) {
      deepMerge(metadata, meta);
    }

    const outputs: OutputIdMap = elements.reduce((carry, item) => {
      if (!TerraformOutput.isTerraformOutput(item)) {
        return carry;
      }

      deepMerge(
        carry,
        item.node.path.split("/").reduceRight((innerCarry, part) => {
          if (Object.keys(innerCarry).length === 0) {
            return { [part]: item.friendlyUniqueId };
          }
          return { [part]: innerCarry };
        }, {}),
      );

      return carry;
    }, {});

    const tf = {};
    const locals: { locals?: any } = {};

    const tfMeta = {
      "//": {
        metadata,
        outputs,
      },
    };
    const hclFragments = fragments
      .map((frag) => {
        let res = "";
        if (frag.resource) {
          const { hcl, metadata } = renderResource(frag.resource);
          deepMerge(tfMeta, metadata);
          res = [res, hcl].join("\n");
        }

        if (frag.data) {
          const { hcl, metadata } = renderDatasource(frag.data);
          deepMerge(tfMeta, metadata);
          res = [res, hcl].join("\n");
        }

        if (frag.ephemeral) {
          const { hcl, metadata } = renderEphemeral(frag.ephemeral);
          deepMerge(tfMeta, metadata);
          res = [res, hcl].join("\n");
        }

        if (frag.provider) {
          deepMerge(tf, frag);
          res = [res, renderProvider(frag.provider)].join("\n\n");
        }

        if (frag.terraform) {
          deepMerge(tf, frag);
        }

        if (frag.module) {
          const { hcl, metadata } = renderModule(frag.module);
          deepMerge(tfMeta, metadata);
          res = [res, hcl].join("\n");
        }

        if (frag.output) {
          res = [res, renderOutput(frag.output)].join("\n\n");
        }

        if (frag.moved) {
          res = [res, renderMoved(frag.moved)].join("\n\n");
        }

        if (frag.import) {
          res = [res, renderImport(frag.import)].join("\n\n");
        }

        if (frag.locals) {
          deepMerge(locals, frag);
        }

        if (frag.variable) {
          res = [res, renderVariable(frag.variable)].join("\n\n");
        }

        return res;
      })
      .filter((frag) => frag !== undefined);

    deepMerge(tf, this.rawOverrides);
    const terraformBlock = (tf as any)?.terraform;

    let terraformBlockHcl = "";
    if (terraformBlock) {
      terraformBlockHcl = renderTerraform(terraformBlock);
      deepMerge(tfMeta, { terraform: cleanForMetadata(terraformBlock) });
    }

    let localsHcl = "";
    if (locals) {
      localsHcl = renderLocals(locals.locals);

      if (localsHcl) {
        // Hacky way to add a newline between the terraform block and the locals block
        localsHcl = "\n\n" + localsHcl;
      }
    }

    return {
      hcl: resolve(
        this,
        [terraformBlockHcl, localsHcl, ...hclFragments].join(""),
      ),
      metadata: resolve(this, tfMeta),
    };
  }

  public toTerraform(): any {
    const tf = {};

    const metadata: TerraformStackMetadata = {
      version: this.cdktfVersion,
      stackName: this.node.id,
      backend: "local", // overwritten by backend implementations if used
      cloud: undefined, // overwritten by cloud and remote backend implementations
      ...(Object.keys(this.rawOverrides).length > 0
        ? { overrides: { stack: Object.keys(this.rawOverrides) } }
        : {}),
    };

    // Render first: rendering an element may still create elements, and the
    // metadata below must cover them too.
    const { elements, fragments } = renderUntilStable(this, (e) =>
      resolve(this, e.toTerraform()),
    );

    const metadatas = elements.map((e) => resolve(this, e.toMetadata()));
    for (const meta of metadatas) {
      deepMerge(metadata, meta);
    }

    const outputs: OutputIdMap = elements.reduce((carry, item) => {
      if (!TerraformOutput.isTerraformOutput(item)) {
        return carry;
      }

      deepMerge(
        carry,
        item.node.path.split("/").reduceRight((innerCarry, part) => {
          if (Object.keys(innerCarry).length === 0) {
            return { [part]: item.friendlyUniqueId };
          }
          return { [part]: innerCarry };
        }, {}),
      );

      return carry;
    }, {});

    (tf as any)["//"] = { metadata, outputs };

    for (const fragment of fragments) {
      deepMerge(tf, fragment);
    }

    const overrides = this.node.tryGetContext(ESCAPE_LITERAL_TEMPLATE_KEYS)
      ? escapePlainObjectKeys(this.rawOverrides)
      : this.rawOverrides;
    deepMerge(tf, overrides);

    return resolve(this, tf, false, true);
  }

  public registerOutgoingCrossStackReference(identifier: string) {
    if (this.crossStackOutputs[identifier]) {
      return this.crossStackOutputs[identifier];
    }

    const output = new TerraformOutput(
      this,
      `cross-stack-output-${identifier}`,
      {
        value: ref(identifier, this),
        sensitive: true,
      },
    );

    this.crossStackOutputs[identifier] = output;
    return output;
  }

  public registerIncomingCrossStackReference(fromStack: TerraformStack) {
    if (this.crossStackDataSources[String(fromStack)]) {
      return this.crossStackDataSources[String(fromStack)];
    }
    const originBackend = fromStack.ensureBackendExists();
    const originPath = fromStack.node.path;

    const remoteState = originBackend.getRemoteStateDataSource(
      this,
      `cross-stack-reference-input-${originPath}`,
      originPath,
    );

    this.crossStackDataSources[originPath] = remoteState;
    return remoteState;
  }

  /**
   * The data source registerIncomingCrossStackReference added for references to fromStack, if any.
   * @param fromStack - the stack the references point to
   * @returns the data source
   * @internal
   */
  public _incomingCrossStackDataSource(
    fromStack: TerraformStack,
  ): TerraformRemoteState | undefined {
    return this.crossStackDataSources[fromStack.node.path];
  }

  // Check here for loops in the dependency graph
  public dependsOn(stack: TerraformStack): boolean {
    return (
      this.dependencies.includes(stack) ||
      this.dependencies.some((d) => d.dependsOn(stack))
    );
  }

  public addDependency(dependency: TerraformStack) {
    if (dependency.dependsOn(this)) {
      throw stackHasCircularDependency(this, dependency);
    }

    if (this.dependencies.includes(dependency)) {
      return;
    }

    this.dependencies.push(dependency);
  }

  /**
   * Run all validations on the stack.
   */
  public runAllValidations() {
    const errors: { message: string; source: IConstruct }[] =
      this._ownedConstructs()
        .map((node) =>
          node.node
            .validate()
            .map((error) => ({ message: error, source: node })),
        )
        .reduce((prev, curr) => [...prev, ...curr], []);
    if (errors.length > 0) {
      const errorList = errors
        .map((e) => `[${e.source.node.path}] ${e.message}`)
        .join("\n  ");
      throw stackValidationFailure(errorList);
    }
  }

  public hasResourceMove(): boolean {
    return terraformElements(this).some((e) => {
      if (TerraformResource.isTerraformResource(e) && e.hasResourceMove()) {
        return true;
      }
      return false;
    });
  }
}

/**
 * Upper bound for fixpoint passes over a stack's elements. Each pass only
 * handles elements created by the previous one, so hitting this means
 * elements keep creating more elements forever.
 */
const MAX_PREPARE_PASSES = 100;

/**
 * Renders every element of the stack, then renders the elements created while
 * rendering, until a pass creates nothing new. Returns the final elements in
 * tree order with their fragment.
 */
function renderUntilStable(
  stack: TerraformStack,
  render: (e: TerraformElement) => any,
): { elements: TerraformElement[]; fragments: any[] } {
  const rendered = new Map<TerraformElement, any>();
  for (let pass = 0; ; pass++) {
    const pending = terraformElements(stack).filter((e) => !rendered.has(e));
    if (pending.length === 0) break;
    if (pass >= MAX_PREPARE_PASSES) {
      throw prepareDidNotConverge(stack.node.path, MAX_PREPARE_PASSES);
    }
    pending.forEach((e) => rendered.set(e, render(e)));
  }
  const elements = terraformElements(stack);
  return { elements, fragments: elements.map((e) => rendered.get(e)) };
}

/**
 * Collects the TerraformElements in a construct subtree, not descending into nested stacks
 * @param node Root of the subtree to search
 * @param into Array the found elements are appended to
 * @returns The array of collected elements
 */
function terraformElements(
  stack: TerraformStack,
  node: IConstruct = stack._elementRoot,
  into: TerraformElement[] = [],
): TerraformElement[] {
  if (TerraformElement.isTerraformElement(node)) {
    into.push(node);
  }

  for (const child of node.node.children) {
    // Don't recurse into a substack or another stack's host
    if (!stack._ownsSubtreeOf(child)) {
      continue;
    }

    terraformElements(stack, child, into);
  }

  return into;
}

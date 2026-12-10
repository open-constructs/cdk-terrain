# cdktn as a WASI Preview 2 component

Prototype that compiles `cdktn` into a WebAssembly Preview 2 component,
`dist/cdktn.wasm`, built with
[ComponentizeJS](https://github.com/bytecodealliance/componentize-js).
Modeled on the same approach as `aws-cdk`'s own `tools/@aws-cdk/wasi`
prototype.

There is no fixed demo stack baked into the component. Every export
(`src/synthesize.mjs`) takes a real app's own bundled code - its compiled
`bin/*.ts` entry, which calls its own `app.synth()` - and runs it against
this component's own `cdktn`/`constructs`. `fixtures/demo-app.mjs` (one
`TerraformStack` with a `@cdktn/provider-aws` `S3Bucket` and a
deny-insecure-transport bucket policy) is what this component's own tests
use as "a real app" - see `scripts/build-fixture.mjs`.

`deploy`, `diff`, and `destroy` (`src/deploy.mjs`/`diff.mjs`/`destroy.mjs`)
run the bundle, then a real `terraform`/`tofu` binary - `init` then
`apply`/`plan`/`destroy` - against its one synthesized stack's working
directory. A WASI component can't exec a subprocess itself, so this
component never tries to be its own Terraform/OpenTofu executor; instead
it declares a `terraform-executor` WIT import (see `wit/cdktn/world.wit`)
and calls through it, leaving the actual subprocess spawn to whatever host
the component runs under - see "The `terraform-executor` import" below.
`list-stacks`, `version`, and `help` round out the exports; see
`src/help.mjs` for what each does.

## Run

```sh
pnpm install
pnpm synth              # reference: plain Node.js synthesis of fixtures/demo-app.mjs, writes JSON to stdout
pnpm build              # componentizes to dist/cdktn.wasm
pnpm test:wasm          # runs synthesize()/list-stacks()/version()/help() in the component against the fixture
pnpm test:plan          # reference: plain Node.js diff() (init+plan) against the fixture, via a real terraform/tofu binary
pnpm test:wasm-plan     # runs the same diff() inside the component, via scripts/wasm-host.mjs
pnpm test:wasmtime-compose # composes a virtualized terraform-executor in with wasm-tools, runs diff() under plain `wasmtime run --invoke`
pnpm test               # all four
```

Requires `pnpm build` to have been run in the repo root first (this tool
depends on the local `cdktn` package via `workspace:*`, not a published
release), and a real `terraform` (or `tofu`, see below) binary on `PATH`.
`test:wasmtime-compose` additionally needs a real `wasm-tools` and
`wasmtime` binary on `PATH` (the Bytecode Alliance CLIs, not npm
packages) - see "Composing a standalone component for `wasmtime`" below.

## Running a real app through this component

Every export's first parameter is `bundle: string` - the same user app
bundle `src/synthesize.mjs`'s own doc comment describes: a `bin/*.ts`
entry, compiled ahead of time (host-side, e.g. with esbuild - see
`scripts/build-fixture.mjs` for exactly that, applied to
`fixtures/demo-app.mjs`) marking only `cdktn`/`constructs` as external, so
whatever provider package(s) it imports (`@cdktn/provider-aws`, etc.) end
up inlined into the bundle string itself. `synthesize`'s own `require()`
shim only ever needs to resolve `cdktn`/`constructs`/a few Node builtins
as a result - never a provider package by name.

Import directly from each class's own submodule path
(`@cdktn/provider-aws/lib/s3-bucket/index.js`), not the top-level
`@cdktn/provider-aws` barrel: seen first in `fixtures/demo-app.mjs`'s own
comment, that barrel's `lib/index.js` unconditionally `require()`s every
one of its ~2400 generated resource submodules just to re-export each as
a namespace, so a bundler inlines the whole thing into the bundle string
regardless of which name is actually used. Harmless for a normal Node
app, but the bundle gets dynamically evaluated inside this component's
own constrained Wasm linear memory at `synthesize()`-call time (not at
build time) - large enough to run the guest out of memory.

## The `terraform-executor` import

`world.wit` declares one non-WASI import:

```wit
interface terraform-executor {
  init: func(cwd: string) -> result<string, string>;
  plan: func(cwd: string) -> result<string, string>;
  apply: func(cwd: string) -> result<string, string>;
  destroy: func(cwd: string) -> result<string, string>;
}
```

This mirrors the real `terraform`/`tofu` CLI contract `@cdktn/cli-core`'s
own `TerraformCli` already drives. `deploy`/`diff`/`destroy` call through
it rather than reaching for `child_process` themselves (which a WASI guest
can't do) or reimplementing a provider's own API calls by hand (which an
earlier version of this tool did, for exactly one resource type, and
explicitly wasn't meant to grow into a general executor).

Satisfying this import is the host's job, not the guest's:

- `scripts/terraform-executor-host.mjs` is the one place a `terraform`/
  `tofu` binary is actually spawned, as a plain Node subprocess
  (`execFileSync`). `TERRAFORM_BINARY_NAME` picks which binary - "terraform"
  by default, "tofu" if set - the same selection `@cdktn/cli-core` itself
  uses. Every `apply`/`destroy` call passes `-auto-approve`, so there's
  nothing for this component to approve interactively; each call captures
  the whole stdout as one string rather than streaming it.
- Running the actual component (not just calling these functions directly
  from plain Node, which `scripts/test-plan.mjs` does) needs a _custom
  host_: `wasmtime run --invoke` has no way to wire a host-defined function
  to a non-WASI import. `scripts/wasm-host.mjs` instead uses `jco transpile`
  to turn `dist/cdktn.wasm` into a plain JS module (standard `wasi:*`
  imports resolve to `@bytecodealliance/preview2-shim` automatically; its
  `map` option points `local:cdktn/terraform-executor` at
  `scripts/terraform-executor-import.mjs`, which re-exports the host
  executor) and runs that directly under Node.

## Composing a standalone component for `wasmtime`

`scripts/test-wasmtime-compose.mjs` runs `diff()` a third way: not
through `scripts/wasm-host.mjs`'s custom Node host at all, but under
plain `wasmtime run --invoke` - the actual Bytecode Alliance CLI, not a
JS runtime. `wasmtime run --invoke` has no way to wire a host-defined
function to a non-WASI import either, so this path can't satisfy
`local:cdktn/terraform-executor` the way `scripts/terraform-executor-import.mjs`
does; it has to remove that import entirely first:

- `wit/terraform-executor-virtual/world.wit` declares a second, tiny
  world that only `export`s the same `terraform-executor` interface
  `wit/cdktn/world.wit` imports (same package/interface name and
  signature - required for the next step's name-based matching).
  `src/terraform-executor-virtual.mjs` backs it with canned responses
  instead of a real `terraform`/`tofu` subprocess - no real plan/apply
  output, and nothing for `wasmtime run`'s own sandboxed component to
  spawn a subprocess with anyway.
- `scripts/build-virtual-terraform-executor.mjs` componentizes that into
  `dist/terraform-executor-virtual.wasm` (plain `componentize-js`, no
  bundling needed - that file has no Node builtins to shim).
- `scripts/compose-wasmtime-component.mjs` runs `wasm-tools compose
dist/cdktn.wasm -d dist/terraform-executor-virtual.wasm -o
dist/cdktn-virtual.wasm`, linking the virtual executor's export
  directly into `dist/cdktn.wasm`'s matching import at the Wasm binary
  level. The result has no `local:cdktn/*` import left at all - only the
  standard `wasi:*` ones `wasmtime run` already provides natively (`-S
http=y` still has to be passed explicitly - see the script's own
  comment on why `wasi:http` shows up here regardless).
- `wasmtime run -S http=y -S cwd=/workspace --dir <hostDir>::/workspace
--dir <dereferenced-node_modules>::/workspace/node_modules --invoke
'diff()' dist/cdktn-virtual.wasm` then runs the composed component
  directly, no Node host of any kind involved on the component side.
  `--invoke`'s own output is wave-encoded (`ok("...")`/`err("...")`,
  escaped) - the script's `decodeWaveResult` unwraps it back to a plain
  string for assertions.

This proves `dist/cdktn.wasm` is a real, portable component-model
component - satisfying its one custom import by composition, then
running under a runtime with no JS or Node involvement at all - not
just something `jco`'s own JS tooling happens to be able to load.

## Deploying for real

`deploy()`/`destroy()` run real `apply -auto-approve`/`destroy -auto-approve`
against whatever AWS credentials and region the host process's own
environment provides (forwarded as-is to the `terraform`/`tofu`
subprocess) - there's no mock here, unlike `diff()`'s `init`+`plan`, which
needs no real AWS access at all since `fixtures/demo-app.mjs` has no data
sources that call out to AWS (`skip_credentials_validation`/
`skip_requesting_account_id`/`skip_metadata_api_check` are set on the
provider precisely so `init`/`plan` never need to). Running `deploy()`
with that bundle creates a real S3 bucket - billed, and only cleaned up
by a later `destroy()` against the same working directory (same `hostDir`
for `scripts/wasm-host.mjs`, since that's where `terraform.tfstate`
lives).

## Why `synthesize` needed more than a WIT world

Getting a working `synthesize` export this far took two real obstacles:

1. **`change-case`'s `snakeCase` uses Unicode property escapes
   (`\p{Ll}`/`\p{Lu}`)** to split words for `toTerraformIdentifier`.
   Valid, ordinary ES2018+ JS - but componentize-js's embedded SpiderMonkey
   build rejects them (`invalid class property name in regular
expression`), and only inside the Wasm engine: the exact same code runs
   fine under plain Node, because V8 compiles a regex's body lazily on
   first use while Wizer's snapshot phase apparently compiles every
   reachable regex literal eagerly. `src/shims/change-case.mjs` re-implements
   `snakeCase` with a plain ASCII word splitter - `toTerraformIdentifier`
   only ever feeds it ASCII property names from generated provider
   bindings, so the Unicode awareness bought nothing here anyway.
2. **`node:path` always wires through `wasi:cli/environment`**, even
   though nothing here calls a `path` function that needs a cwd. jco's
   `node:path` polyfill unconditionally imports `initialCwd` to back
   `path.resolve()`'s fallback, with no shim-based way to opt out - so
   `world.wit` declares that one WASI import, purely structurally; it's
   never actually read at runtime by this component's one code path
   (`cdktn`'s dead-code asset-staging modules are what pull in `node:path`
   in the first place).

(An earlier version of this component statically imported
`@cdktn/provider-aws` for a fixed demo stack, which needed a third
workaround - that package's own barrel OOMing componentize-js's Wizer
snapshot at _build_ time. Since nothing in `src/` imports a provider
package anymore - only a dynamically-evaluated bundle string ever does,
at `synthesize()`-_call_ time - that specific problem no longer applies to
this component's own build; see "Running a real app through this
component" above for the _different_, runtime-memory version of basically
the same problem that replaced it.)

Every export additionally needs a real `cdk.tf.json` on disk
(`app.synth()`, not `Testing.synth()`'s pure in-memory JSON) - that's what
`world.wit`'s `wasi:filesystem/types`/`preopens` imports back, and what
`src/shims/fs.mjs`'s real `wasi:filesystem`-backed implementation of
`existsSync`/`mkdirSync`/`readFileSync`/`writeFileSync`/`unlinkSync` (and
more, for asset staging) is for. `deploy`/`diff`/`destroy` then read
`cdk.tf.json`'s sibling `manifest.json` back (`src/synthesize.mjs`'s
`readManifest`/`singleStackWorkingDirectory`) to find the one stack's own
working directory the `terraform-executor` import needs.

`cdktn`'s own default local-backend state path is
`path.join(process.cwd(), "terraform.<stackId>.tfstate")` - meaningful for
a real CLI run (`process.cwd()` is the project root there), but
meaningless inside this component's WASI sandbox (`process.mjs`'s shimmed
`cwd()` is just an arbitrary `"/"` unless something calls `chdir`).
`fixtures/demo-app.mjs` sets an explicit relative `LocalBackend` path
instead, so state stays inside the stack's own synthesized working
directory regardless of what `process.cwd()` happens to be - any real app
bundle run through this component needs to do the same.

## Scope

- There is no fixed demo stack and no bootstrapping: `synthesize`,
  `deploy`, `diff`, `destroy`, and `list-stacks` all take the real app's
  own bundle (see "Running a real app through this component" above).
  `version` and `help` round out the exports. There's no `bootstrap` or
  `init` command: neither maps cleanly onto the Terraform/OpenTofu model
  the way they do for CDK (no CDKToolkit-style bootstrap stack, no
  template scaffolding here).
- `deploy`/`diff`/`destroy` only support a bundle that synthesizes exactly
  one stack - there's no stack selector, unlike real `cdktn-cli`'s
  `--stack`/`-e`. `list-stacks` has no such restriction; it reports every
  stack id a bundle produces.
- The `terraform-executor` import always passes `-auto-approve` and never
  answers an interactive prompt (unlike `@cdktn/cli-core`'s real
  `TerraformCli`, which streams output live and can write to the
  subprocess's stdin) - every call just captures the final stdout as one
  string. That's enough for `fixtures/demo-app.mjs`, which never needs
  interactive approval or a variable prompt; a real app bundle that does
  would need those answered some other way first.

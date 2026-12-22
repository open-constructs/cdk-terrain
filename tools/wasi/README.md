# cdktn as a WASI Preview 2 component

Prototype that compiles `cdktn` into a WebAssembly Preview 2 component, `dist/cdktn.wasm`.
It uses [ComponentizeJS](https://github.com/bytecodealliance/componentize-js).

Each export runs the entry point of a real app from the `/workspace` preopen.
The entry point comes from the `app` field of `cdktf.json`. The app runs against the `cdktn` and `constructs` copies in the component.
`fixtures/demo-app/` is the app that the tests use. It has one stack with two `null_resource` resources and needs no cloud credentials.

## Exports

| Export        | Action                                                        |
| ------------- | ------------------------------------------------------------- |
| `synthesize`  | Runs the app and returns a summary of the synthesized stacks. |
| `list-stacks` | Returns the stack ids, one per line.                          |
| `deploy`      | Runs `terraform init` and `apply -auto-approve` on one stack. |
| `diff`        | Runs `terraform init` and `plan` on one stack.                |
| `destroy`     | Runs `terraform destroy -auto-approve` on one stack.          |
| `version`     | Returns the package version.                                  |
| `help`        | Returns the help text.                                        |

## Run

```sh
pnpm install
pnpm synth                 # plain Node synthesis of the fixture, JSON on stdout
pnpm build                 # builds dist/cdktn.wasm
pnpm test:wasm             # synthesize, list-stacks, version, and help in the component
pnpm test:plan             # plain Node diff() with a real terraform or tofu binary
pnpm test:wasm-plan        # diff() in the component, through scripts/wasm-host.mjs
pnpm test:wasmtime-compose # diff() under `wasmtime run`, with a virtual executor
pnpm test                  # all of the above
```

Requirements:

- Run `pnpm build` in the repository root first. This package uses the local `cdktn` package.
- Put a `terraform` or `tofu` binary on `PATH`. Set `TERRAFORM_BINARY_NAME` to choose the binary.
- For `test:wasmtime-compose`, put `wasm-tools` and `wasmtime` on `PATH`.

## The `terraform-executor` import

A WASI guest cannot spawn a subprocess. The component imports `terraform-executor` (see `wit/cdktn/world.wit`) and the host runs the binary.

```wit
interface terraform-executor {
  init: func(cwd: string) -> result<string, string>;
  plan: func(cwd: string) -> result<string, string>;
  apply: func(cwd: string) -> result<string, string>;
  destroy: func(cwd: string) -> result<string, string>;
}
```

- `scripts/terraform-executor-host.mjs` spawns the binary. Each call returns the full stdout.
- `scripts/wasm-host.mjs` transpiles the component with `jco` and runs it on Node. It maps the import to `scripts/terraform-executor-import.mjs`.

## Composing a component for `wasmtime`

`wasmtime run --invoke` cannot wire a custom import. `scripts/test-wasmtime-compose.mjs` removes the import first:

1. `src/terraform-executor-virtual.mjs` exports the same interface with canned output.
2. `scripts/build-virtual-terraform-executor.mjs` builds it into `dist/terraform-executor-virtual.wasm`.
3. `scripts/compose-wasmtime-component.mjs` runs `wasm-tools compose` to produce `dist/cdktn-virtual.wasm`.
4. The test runs `diff()` on the composed component with `wasmtime run --invoke`.

## Constraints

- `deploy`, `diff`, and `destroy` support exactly one synthesized stack. `list-stacks` has no such limit.
- Every call passes `-auto-approve` and does not answer prompts.
- Every export writes `cdk.tf.json` to disk, so the host must mount a `/workspace` preopen.
- The app must set a relative `LocalBackend` path. The default state path uses `process.cwd()`, which is arbitrary in the sandbox.
- Import provider classes from submodule paths, not the provider barrel. A barrel such as `@cdktn/provider-aws` loads thousands of files and runs out of memory.
- WASI preopens do not follow symlinks that leave the preopened root. `scripts/prepare-fixture-workspace.mjs` copies the fixture packages without symlinks.

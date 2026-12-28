// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Fake `terraform-executor` export that returns canned output and spawns no
// process. `scripts/compose-wasmtime-component.mjs` composes it into
// dist/cdktn.wasm for `wasmtime run`, which cannot wire a custom import.
//
// Each output echoes `cwd` so tests can check the translated path.
//
// The world exports the interface itself, so componentize-js expects one
// camelCased namespace object.
export const terraformExecutor = {
  init(cwd) {
    return `Initializing the backend...\n\nTerraform has been successfully initialized! (virtualized terraform-executor, cwd=${cwd})\n`;
  },

  plan(cwd) {
    return (
      `Terraform will perform the following actions:\n\n` +
      `  # null_resource.DemoResourceA will be created\n` +
      `  + resource "null_resource" "DemoResourceA" {\n` +
      `      + triggers = {\n` +
      `          + "purpose" = "wasi-demo"\n` +
      `        }\n` +
      `    }\n\n` +
      `  # null_resource.DemoResourceB will be created\n` +
      `  + resource "null_resource" "DemoResourceB" {\n` +
      `      + triggers = (known after apply)\n` +
      `    }\n\n` +
      `Plan: 2 to add, 0 to change, 0 to destroy. (virtualized, cwd=${cwd})\n`
    );
  },

  apply(cwd) {
    return `Apply complete! Resources: 2 added, 0 changed, 0 destroyed. (virtualized, cwd=${cwd})\n`;
  },

  destroy(cwd) {
    return `Destroy complete! Resources: 2 destroyed. (virtualized, cwd=${cwd})\n`;
  },
};

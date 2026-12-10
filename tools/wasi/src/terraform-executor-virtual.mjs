// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Backs `wit/terraform-executor-virtual/world.wit`'s own `terraform-executor`
// export - a fake `terraform`/`tofu` binary, not a real one, so this
// component never spawns a subprocess and needs no filesystem access at
// all. Composed into dist/cdktn.wasm by scripts/compose-wasmtime-component.mjs
// (via `wasm-tools compose`) to stand in for
// scripts/terraform-executor-host.mjs's real version - good for
// scripts/test-wasmtime-compose.mjs, which runs the result under plain
// `wasmtime run --invoke`, a host with no way to wire a custom
// `local:cdktn/terraform-executor` import the way
// scripts/wasm-host.mjs's `jco transpile` + Node can.
//
// Canned output, keyed only on which call it is - `cwd` is echoed back
// so a test can confirm the real `cwd` (translated from the guest's own
// `/workspace`-relative path) reached this far, without this component
// needing to interpret it as a real path itself.
//
// A single `terraformExecutor` namespace object, not individual named
// exports: the world exports the `terraform-executor` *interface*
// itself (not bare functions, unlike wit/cdktn/world.wit's own
// `synthesize`/`deploy`/...), so componentize-js expects the matching
// camelCased interface name as one export, holding each function as a
// property.
export const terraformExecutor = {
  init(cwd) {
    return `Initializing the backend...\n\nTerraform has been successfully initialized! (virtualized terraform-executor, cwd=${cwd})\n`;
  },

  plan(cwd) {
    return (
      `Terraform will perform the following actions:\n\n` +
      `  # aws_s3_bucket.DemoBucket will be created\n` +
      `  + resource "aws_s3_bucket" "DemoBucket" {\n` +
      `      + bucket = "cdktn-wasmtime-compose-demo"\n` +
      `    }\n\n` +
      `  # aws_s3_bucket_policy.DemoBucketPolicy will be created\n` +
      `  + resource "aws_s3_bucket_policy" "DemoBucketPolicy" {\n` +
      `      + bucket = (known after apply)\n` +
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

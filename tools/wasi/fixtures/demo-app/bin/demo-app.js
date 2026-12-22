// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
/* eslint-disable no-undef -- CommonJS entry, so `require` is a real global. */
// Test fixture: a CommonJS app entry, in the form `tsc` emits for a `bin/*.ts` file.
const { App, LocalBackend, TerraformStack } = require("cdktn");
// The null provider needs no credentials. Import from the submodule path to
// avoid loading the provider barrel.
const { NullProvider } = require("@cdktn/provider-null/lib/provider/index.js");
const { Resource } = require("@cdktn/provider-null/lib/resource/index.js");

const app = new App();
const stack = new TerraformStack(app, "WasiDemoStack");

// The default state path uses `process.cwd()`, which is arbitrary in the WASI
// sandbox. A relative path keeps state in the stack working directory.
new LocalBackend(stack, { path: "terraform.tfstate" });

// `App.synth()` requires a provider construct in the stack.
new NullProvider(stack, "Null");

const first = new Resource(stack, "DemoResourceA", {
  triggers: { purpose: "wasi-demo" },
});
// A cross-resource reference exercises dependency ordering.
new Resource(stack, "DemoResourceB", {
  triggers: { dependsOnId: first.id },
});

app.synth();

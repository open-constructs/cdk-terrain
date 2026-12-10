// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
/* eslint-disable no-undef -- deliberately CommonJS (see below), so `require` is a real global here, not an unresolved reference. */
// A plain cdktn app entry - exactly the shape a real user's `bin/*.ts`
// takes (builds a stack, calls `app.synth()` itself), already in the
// CommonJS form `tsc` would compile a real `.ts` entry to (see this
// directory's own `cdktf.json`: nothing here actually runs `tsc` on this
// fixture, since it's already plain JS). Used only as a test fixture
// (see scripts/prepare-fixture-workspace.mjs): `synthesize()` always runs
// a real app's own entry point straight off the mounted workspace (no
// fixed demo stack baked into the component, and no host-side bundling
// step), so this is the "real app" this component's own tests exercise
// it with.
const { App, LocalBackend, TerraformStack } = require("cdktn");
// Imported from each class's own submodule path, not the top-level
// `@cdktn/provider-aws` barrel: that barrel's `lib/index.js`
// unconditionally `require()`s every one of its ~2400 generated resource
// submodules just to re-export each as a namespace. Harmless for a real
// app running on real Node, and no longer a problem for this component
// either now that `synthesize()` reads one real file at a time instead
// of evaluating one host-bundled string (see src/synthesize.mjs's own
// doc) - this fixture still avoids the barrel anyway, so a `require()`
// of a name this demo stack doesn't use is never reachable at all,
// bundled or not.
const { AwsProvider } = require("@cdktn/provider-aws/lib/provider/index.js");
const { S3Bucket } = require("@cdktn/provider-aws/lib/s3-bucket/index.js");
const {
  S3BucketPolicy,
} = require("@cdktn/provider-aws/lib/s3-bucket-policy/index.js");
const {
  DataAwsIamPolicyDocument,
} = require("@cdktn/provider-aws/lib/data-aws-iam-policy-document/index.js");

const app = new App();
const stack = new TerraformStack(app, "WasiDemoStack");

// `cdktn`'s own default local-backend path is
// `path.join(process.cwd(), "terraform.<stackId>.tfstate")` - meaningful
// for a real CLI run (where `process.cwd()` is the project root), but
// meaningless inside the WASI sandbox `synthesize()` runs this app in
// (`process.mjs`'s shimmed `cwd()` is just an arbitrary "/" unless
// something calls `chdir`). An explicit relative path keeps state inside
// the stack's own synthesized working directory instead.
new LocalBackend(stack, { path: "terraform.tfstate" });

// `skip*` avoids any STS/IMDS call during `init`/`plan`/`apply` - this
// demo stack never reads anything that needs them (no caller-identity or
// partition data sources), and a WASI sandbox's network access is narrow
// enough that depending on them is best avoided anyway.
new AwsProvider(stack, "Aws", {
  region: "us-east-1",
  skipCredentialsValidation: true,
  skipRequestingAccountId: true,
  skipMetadataApiCheck: true,
});

const bucket = new S3Bucket(stack, "DemoBucket", {
  bucketPrefix: "cdktn-wasi-demo-",
});
const policyDocument = new DataAwsIamPolicyDocument(
  stack,
  "DemoBucketPolicyDocument",
  {
    statement: [
      {
        effect: "Deny",
        actions: ["s3:*"],
        resources: [bucket.arn, `${bucket.arn}/*`],
        principals: [{ type: "AWS", identifiers: ["*"] }],
        condition: [
          { test: "Bool", variable: "aws:SecureTransport", values: ["false"] },
        ],
      },
    ],
  },
);
new S3BucketPolicy(stack, "DemoBucketPolicy", {
  bucket: bucket.bucket,
  policy: policyDocument.json,
});

app.synth();

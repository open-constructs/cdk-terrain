// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { componentWitMetadataForWorld } from "@bytecodealliance/jco-transpile";
import { componentize } from "@bytecodealliance/componentize-js";

const jcoDist = fileURLToPath(
  new URL("./", import.meta.resolve("@bytecodealliance/jco")),
);
const { bundleComponentSource } = await import(`${jcoDist}bundle.js`);
const { nodeBuiltinPlugin } = await import(`${jcoDist}node-builtins/index.js`);

const sourcePath = fileURLToPath(
  new URL("../src/cdktn-entry.mjs", import.meta.url),
);
const witPath = fileURLToPath(new URL("../wit/cdktn/", import.meta.url));
const worldName = "cdktn";
// jco-std's own `node:crypto`, not a hand-rolled shim - must match
// src/synthesize.mjs's own literal path for the same module (that one
// backs `require("crypto")` for the *dynamically* eval'd app bundle; this
// one backs `cdktn`'s own *statically* linked code).
const cryptoShimPath = fileURLToPath(
  new URL(
    "../node_modules/@bytecodealliance/jco-std/dist/wasi/0.2.x/node/24.x.x/crypto.js",
    import.meta.url,
  ),
);
const osShimPath = fileURLToPath(
  new URL("../src/shims/os.mjs", import.meta.url),
);
const processShimPath = fileURLToPath(
  new URL("../src/shims/process.mjs", import.meta.url),
);
const childProcessShimPath = fileURLToPath(
  new URL("../src/shims/child-process.mjs", import.meta.url),
);
const changeCaseShimPath = fileURLToPath(
  new URL("../src/shims/change-case.mjs", import.meta.url),
);
const bundlePath = fileURLToPath(
  new URL("../dist/cdktn.bundle.mjs", import.meta.url),
);
const componentPath = fileURLToPath(
  new URL("../dist/cdktn.wasm", import.meta.url),
);

await mkdir(new URL("../dist/", import.meta.url), { recursive: true });

const worldMetadata = await componentWitMetadataForWorld(
  { tag: "path", val: witPath },
  worldName,
);

// `process` stays aliased directly rather than routed through
// `nodeBuiltinPlugin`'s own `processModule` option: jco's `process` builtin
// wraps it in an `export { default } from ...; export * from ...;` virtual
// re-export module, which breaks `require("process")` call sites in the
// bundled CJS dependencies (confirmed by testing).
const shimAliasPlugin = {
  name: "guest-builtin-shims",
  resolveId(id) {
    return (
      {
        process: processShimPath,
        "node:process": processShimPath,
        "change-case": changeCaseShimPath,
      }[id] ?? null
    );
  },
};

const bundledSource = await bundleComponentSource(sourcePath, {
  inject: {
    process: [processShimPath, "default"],
    // jco's own `jco:global-this` virtual module (same "export default
    // globalThis;" a hand-rolled shims/global.mjs would have been) rather
    // than a project-local file - `nodeBuiltinPlugin`'s own `createGlobalsBuiltin`
    // already resolves this specifier, so there's nothing project-specific
    // to maintain here, unlike `process` (see the comment on
    // `shimAliasPlugin` above for why that one stays aliased).
    global: ["jco:global-this", "default"],
  },
  external: [
    "wasi:cli/environment@0.2.12",
    "wasi:filesystem/types@0.2.12",
    "wasi:filesystem/preopens@0.2.12",
    "local:cdktn/terraform-executor",
  ],
  plugins: [
    shimAliasPlugin,
    nodeBuiltinPlugin(worldMetadata, {
      cryptoModule: cryptoShimPath,
      osModule: osShimPath,
      childProcessModule: childProcessShimPath,
      // `node:fs`/`node:vfs` back directly onto `wasi:filesystem` (the two
      // imports world.wit already declares by hand) rather than a
      // hand-rolled shim - jco-std's own implementation, not this
      // project's. See src/shims/fs.mjs for why that file still exists
      // (the dynamically-loaded real app's own `require("fs")` needs its
      // own literal import target, separate from this static bundle's).
      nodejsVfsVia: "wasi-filesystem",
      // Safety net: every Node builtin this bundle touches is overridden
      // above, backed by `wasi:filesystem` (nodejsVfsVia, just above), or
      // is `node:path` (declared as `wasi:cli/environment` in world.wit -
      // see the comment there). Fail loudly instead of silently wiring a
      // WIT import our world doesn't declare.
      onWitRequirement(requirement) {
        const allowed = [
          "wasi:cli/environment@0.2.12",
          "wasi:filesystem/preopens@0.2.12",
          "wasi:filesystem/types@0.2.12",
        ];
        if (!allowed.includes(requirement.witImport)) {
          throw new Error(
            `Unhandled Node builtin requires a WIT import: ${requirement.witImport} (from ${requirement.nodeSpecifier}). Add a shim instead of letting jco auto-wire one.`,
          );
        }
      },
    }),
  ],
});
await writeFile(bundlePath, bundledSource);

const { component } = await componentize({
  sourcePath: bundlePath,
  witPath,
  worldName,
});

await writeFile(componentPath, component);
console.log(
  `Created Preview 2 cdktn component (${component.byteLength} bytes): ${componentPath}`,
);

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
// Must match the crypto path in src/synthesize.mjs.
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

// Alias `process` directly. The jco `processModule` option wraps it in a
// re-export module that breaks `require("process")` in bundled CJS code.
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
      // src/shims/fs.mjs still exists because dynamically loaded app code needs
      // its own literal import target.
      nodejsVfsVia: "wasi-filesystem",
      // Fail the build on any Node builtin that needs a WIT import that world.wit
      // does not declare.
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

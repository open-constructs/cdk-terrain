// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import { access, cp, mkdir, symlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const fixtureDir = fileURLToPath(
  new URL("../fixtures/demo-app/", import.meta.url),
);
const wasiNodeModules = fileURLToPath(
  new URL("../node_modules/", import.meta.url),
);
const dereferencedDir = fileURLToPath(
  new URL("../.fixture-node-modules/", import.meta.url),
);

/** Just the packages `fixtures/demo-app/bin/demo-app.js` actually `require()`s. */
const PACKAGES = ["cdktn", "constructs", "@cdktn/provider-aws"];

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * This package's own `node_modules` is pnpm-managed - `@cdktn/
 * provider-aws` (and most everything else in it) is itself a symlink,
 * into `.pnpm/.../node_modules/@cdktn/provider-aws`. WASI's own preopen
 * sandboxing refuses to follow that, confirmed directly ("not-permitted"
 * from the real componentized guest, even though the symlink's target
 * is nominally still under the same preopened root) - a real end user's
 * own app, installed with plain npm (flat, no symlinks), never hits
 * this; it's purely an artifact of this monorepo's own package manager.
 * So for exactly the handful of packages this fixture needs, dereference
 * (not symlink) into `.fixture-node-modules/` once, cached across runs -
 * `@cdktn/provider-aws` alone is hundreds of megabytes, so paying that
 * cost on every test run would make the whole suite far slower for no
 * benefit, since nothing here ever writes into it.
 */
async function ensureDereferencedPackages() {
  await mkdir(dereferencedDir, { recursive: true });
  for (const packageName of PACKAGES) {
    const dest = `${dereferencedDir}${packageName}`;
    if (await exists(dest)) {
      continue;
    }
    await mkdir(dest.slice(0, dest.lastIndexOf("/")), { recursive: true });
    await cp(`${wasiNodeModules}${packageName}`, dest, {
      recursive: true,
      dereference: true,
    });
  }
  return dereferencedDir;
}

/**
 * Copies `fixtures/demo-app/`'s own few files (`cdktf.json`, `bin/`) into
 * `hostDir`, then symlinks `hostDir/node_modules` to this package's own
 * real, already-installed `node_modules` - good enough for a plain Node
 * reference run (e.g. scripts/test-plan.mjs's own `diff()` call), where
 * there's no WASI sandbox boundary to begin with.
 *
 * For the componentized guest (scripts/test-wasm.mjs et al.), that
 * symlink isn't enough (see `ensureDereferencedPackages`'s own doc) -
 * the returned object is for exactly that case: pass it as
 * `instantiateComponent`'s own `extraPreopens` to mount the
 * dereferenced copy as its own independent, real preopen instead.
 */
export async function prepareFixtureWorkspace(hostDir) {
  await cp(fixtureDir, hostDir, { recursive: true });
  await symlink(wasiNodeModules, `${hostDir}/node_modules`, "dir");
  const dereferenced = await ensureDereferencedPackages();
  return { "/workspace/node_modules": dereferenced };
}

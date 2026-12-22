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

/** Packages that the fixture requires. */
const PACKAGES = ["cdktn", "constructs", "@cdktn/provider-null"];

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Copies the fixture packages into `.fixture-node-modules/` without symlinks.
 *
 * WASI preopen sandboxing refuses to follow the pnpm symlinks.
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
 * Copies the fixture app into `hostDir` and links `node_modules`.
 *
 * The symlink works on plain Node only. The returned preopens mount the
 * dereferenced packages for the componentized guest.
 */
export async function prepareFixtureWorkspace(hostDir) {
  await cp(fixtureDir, hostDir, { recursive: true });
  await symlink(wasiNodeModules, `${hostDir}/node_modules`, "dir");
  const dereferenced = await ensureDereferencedPackages();
  return { "/workspace/node_modules": dereferenced };
}

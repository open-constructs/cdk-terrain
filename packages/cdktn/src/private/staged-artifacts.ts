// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { IConstruct } from "constructs";
import * as fs from "fs";

/**
 * Staged artifacts of this synth, by match key (see `AssetStaging._matchKey`),
 * per construct-tree root. A later asset with the same key copies the artifact
 * instead of building or packing it again. Scoped to the root for the same
 * reason as the hash cache in `asset-staging.ts`.
 */
const stagedArtifactsByRoot = new WeakMap<IConstruct, Map<string, string>>();

/**
 * Absolute path of the artifact already staged this synth for `matchKey`, if
 * it is still on disk.
 */
export function findStagedArtifact(
  root: IConstruct,
  matchKey: string,
): string | undefined {
  const staged = stagedArtifactsByRoot.get(root)?.get(matchKey);
  return staged !== undefined && fs.existsSync(staged) ? staged : undefined;
}

/**
 * Record the absolute path of a successfully staged artifact for `matchKey`.
 */
export function registerStagedArtifact(
  root: IConstruct,
  matchKey: string,
  artifactPath: string,
): void {
  let staged = stagedArtifactsByRoot.get(root);
  if (!staged) {
    staged = new Map();
    stagedArtifactsByRoot.set(root, staged);
  }
  // The first artifact for a key stays the copy source.
  if (!staged.has(matchKey)) {
    staged.set(matchKey, artifactPath);
  }
}

/**
 * Bundlers that must not be matched by `bundlerKey`, even though they have
 * one (a chain with a keyless leg). Held weakly; adds no public surface.
 */
const keyUnshareable = new WeakSet<object>();

/** Exclude `bundler` from sharing by `bundlerKey`; only the same instance matches it. */
export function markKeyUnshareable(bundler: object): void {
  keyUnshareable.add(bundler);
}

/** Whether assets may be matched on this bundler's `bundlerKey`. */
export function sharesByKey(bundler: {
  readonly bundlerKey?: string;
}): boolean {
  return !!bundler.bundlerKey && !keyUnshareable.has(bundler);
}

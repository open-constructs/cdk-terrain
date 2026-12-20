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

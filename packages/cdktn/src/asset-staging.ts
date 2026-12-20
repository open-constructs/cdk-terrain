// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct, IConstruct } from "constructs";
import * as crypto from "crypto";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  AssetHashType,
  AssetOptions,
  BundleOutputType,
  IAsset,
  IAssetBundler,
  IAssetPackaging,
} from "./assets";
import {
  assetHashConflictingHashType,
  assetHashInvalid,
  assetHashTypeCustomRequiresHash,
  assetHashTypeUnknown,
  assetStagingAlreadyStaged,
  assetStagingBundlerDeclined,
  assetStagingBundlerDirectoryOutputNeedsDirectoryPackaging,
  assetStagingBundlerFileOutputNeedsFilePackaging,
  assetStagingBundlerOutputNotDirectory,
  assetStagingBundlerOutputNotFile,
  assetStagingConflictingExcludeOptions,
} from "./errors";
import { CANONICAL_ASSET_HASHES } from "./features";
import { ExcludeIgnoreStrategy, IIgnoreStrategy } from "./ignore-strategy";
import { copySync, hashPath } from "./private/fs";
import { sharesByKey } from "./private/staged-artifacts";

// A resolved hash is used verbatim as a path segment (see `TerraformAsset.path`),
// so it may only contain characters that are always safe there.
const SAFE_ASSET_HASH = /^[A-Za-z0-9_.-]+$/;

/**
 * Context key for a value folded into every computed asset hash in the
 * construct tree, alongside `extraHash`. A bulk cache-busting escape hatch —
 * `extraHash` is scoped to one asset, this is scoped to the whole app.
 */
export const ASSET_HASH_SALT_CONTEXT_KEY = "cdktn:assetHashSalt";

/**
 * Context key naming the stacks a `diff`/`deploy`/`destroy` call will
 * actually run.
 *
 * The CLI sets this to the stack selector it was given, so a deferred
 * (`SOURCE`-hashed) bundler build is not forced for a stack that is not
 * going to be applied. Absent means every stack bundles, matching
 * `app.synth()` without the CLI and `Testing`.
 */
export const BUNDLING_STACKS_CONTEXT_KEY = "cdktn:bundlingStacks";

/**
 * Minimatch-only syntax this matcher does not understand: brace expansion,
 * character classes, extglob, negation, escaping. A pattern using any of
 * these is treated as matching every stack (see {@link matchesStackPattern}).
 */
const MINIMATCH_ONLY_SYNTAX = /[[\]{}()!+@\\]/;

/**
 * Whether a stack selector pattern matches `stackName`.
 *
 * Understands only the `*` (any run of characters) and `?` (one character)
 * wildcards; this is a subset of what the CLI's own `--stack` selectors
 * accept via minimatch. A pattern using syntax outside that subset is
 * treated as matching every stack rather than rejected: under-matching here
 * would silently skip bundling for a stack the CLI selects, while
 * over-matching only costs an unnecessary build.
 */
function matchesStackPattern(stackName: string, pattern: string): boolean {
  if (pattern === stackName) {
    return true;
  }
  if (MINIMATCH_ONLY_SYNTAX.test(pattern)) {
    return true;
  }
  const regexSource = pattern
    .split(/([*?])/)
    .map((part) => {
      if (part === "*") return ".*";
      if (part === "?") return ".";
      return part.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`^${regexSource}$`).test(stackName);
}

/**
 * Whether `stackName`'s assets should bundle this synth.
 *
 * @internal
 */
export function stackRequiresBundling(
  scope: IConstruct,
  stackName: string,
): boolean {
  const patterns = scope.node.tryGetContext(BUNDLING_STACKS_CONTEXT_KEY);
  if (!Array.isArray(patterns)) {
    return true;
  }
  return patterns.some((pattern) => matchesStackPattern(stackName, pattern));
}

/**
 * Caches the base (pre `extraHash`/salt) hash of a `SOURCE`/`OUTPUT` walk,
 * so that multiple `AssetStaging` instances with identical inputs — the same
 * asset referenced from more than one resource or stack — hash the source
 * tree once per synth instead of once per reference.
 *
 * Keyed per construct-tree root (the `App`) rather than at module scope: an
 * App instance lives exactly as long as one synth, so a long-running process
 * that synths repeatedly against changing files (e.g. `cdktn watch`) always
 * gets a fresh cache instead of a stale hash from a previous synth.
 */
const hashCachesByRoot = new WeakMap<IConstruct, Map<string, string>>();

/**
 * The hash cache scoped to a construct-tree root, created on first use.
 *
 * See {@link hashCachesByRoot} for why the cache is scoped per root.
 */
function hashCacheFor(root: IConstruct): Map<string, string> {
  let cache = hashCachesByRoot.get(root);
  if (!cache) {
    cache = new Map();
    hashCachesByRoot.set(root, cache);
  }
  return cache;
}

/**
 * An eager `OUTPUT` build. Assets in one synth with matching build keys share
 * one instance; a keyless build is held by its single asset. The scratch
 * directory outlives the build until the last holder has packed from it or
 * dropped it.
 */
interface SharedBuild {
  readonly scratch: string;
  readonly produced: string;
  readonly outputType: BundleOutputType;
  readonly baseHash: string;
  /** Assets still holding the build; the last release removes the scratch. */
  refs: number;
  /** Registry entry to retire on the last release; set for every keyed build. */
  readonly registry?: { map: Map<string, SharedBuild>; key: string };
}

/**
 * Keyed `OUTPUT` builds of this synth, per construct-tree root, so assets with
 * the same bundlerKey, source, ignore settings, `extraHash` and packaging run
 * a keyed bundler once. An entry for an asset that never stages stays until
 * the root is collected. Scoped to the root for the same reason as
 * {@link hashCachesByRoot}; nothing outlives one synth.
 */
const sharedBuildsByRoot = new WeakMap<IConstruct, Map<string, SharedBuild>>();

/** The shared-build registry scoped to a construct-tree root. */
function sharedBuildsFor(root: IConstruct): Map<string, SharedBuild> {
  let builds = sharedBuildsByRoot.get(root);
  if (!builds) {
    builds = new Map();
    sharedBuildsByRoot.set(root, builds);
  }
  return builds;
}

/**
 * Identity of keyless bundler instances, so the same instance matches itself
 * and two instances never match. Held weakly: no property is added to the
 * user's bundler and the entry dies with it.
 */
const bundlerIds = new WeakMap<IAssetBundler, number>();
let nextBundlerId = 0;

/** Stable number identifying a bundler instance. */
function bundlerId(bundler: IAssetBundler): number {
  let id = bundlerIds.get(bundler);
  if (id === undefined) {
    id = nextBundlerId++;
    bundlerIds.set(bundler, id);
  }
  return id;
}

/**
 * Eager-build scratch directories awaiting cleanup, swept on process exit or
 * an interrupting signal.
 *
 * An `OUTPUT`-hash build runs in the constructor but is normally torn down in
 * `stage()`. When the asset's stack is not synthesized this pass, `stage()`
 * never runs, so the sweep reclaims what can be large trees (`node_modules`,
 * build caches) that `os.tmpdir()` does not clear reliably.
 */
const strandedScratchDirs = new Set<string>();
let exitSweepInstalled = false;

/**
 * Synchronously remove every still-registered scratch directory.
 */
function sweepStrandedScratch(): void {
  for (const stray of strandedScratchDirs) {
    try {
      fs.rmSync(stray, { recursive: true, force: true });
    } catch {
      // Best-effort on the way out; nothing useful to do if it fails.
    }
  }
  strandedScratchDirs.clear();
}

/**
 * Track a scratch directory for removal if it survives to process exit.
 *
 * `exit` alone misses a Ctrl-C or a `kill` during synth — exactly when the
 * largest trees (`node_modules`, build caches) are left behind — because Node
 * does not run `exit` handlers on `SIGINT`/`SIGTERM`. The signal handlers
 * sweep, then re-raise the signal so any other listeners (the CLI's own) still
 * run, or the default disposition terminates the process if there are none.
 */
function registerStrandedScratch(dir: string): void {
  strandedScratchDirs.add(dir);
  if (!exitSweepInstalled) {
    exitSweepInstalled = true;
    // `exit` handlers must be synchronous; `rmSync` is.
    process.once("exit", sweepStrandedScratch);
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.once(signal, () => {
        sweepStrandedScratch();
        // Re-raise so the signal is not swallowed. `process.once` has already
        // removed this listener, so the re-raise reaches whatever else is
        // registered — the CLI's own SIGINT/SIGTERM handlers — or, if nothing
        // is, the default disposition that terminates the process. Removing
        // other listeners here would discard exactly those the app relies on.
        process.kill(process.pid, signal);
      });
    }
  }
}

/**
 * Options for {@link AssetStaging}.
 */
export interface AssetStagingOptions extends AssetOptions {
  /**
   * Absolute path to the source file or directory. Resolving a relative path
   * against `cdktf.json` is the caller's responsibility.
   */
  readonly sourcePath: string;

  /**
   * How the staged result is produced and shaped. The caller decides this
   * (e.g. from its own `AssetType`) — `AssetStaging` never infers or changes
   * it based on `exclude`/`extraHash`.
   */
  readonly packaging: IAssetPackaging;

  /**
   * Paths to exclude, relative to `sourcePath`. Cannot be combined with
   * `ignoreStrategy`, which replaces this matcher rather than layering on
   * top of it.
   *
   * @default - nothing is excluded
   */
  readonly exclude?: string[];

  /**
   * Exclusion matching, for callers that need `.gitignore` / `.dockerignore`
   * parity rather than the built-in exact-path / suffix / directory matcher.
   *
   * @default - `exclude` is used with the built-in matcher
   */
  readonly ignoreStrategy?: IIgnoreStrategy;

  /**
   * Extra information to fold into the hash (e.g. build instructions and
   * other inputs).
   *
   * @default - no extra hash
   */
  readonly extraHash?: string;

  /**
   * A bundler that builds the source into an artifact before staging.
   *
   * Under the default `SOURCE` hashing the build is deferred to `stage()` and
   * stays skippable; `OUTPUT` hashing builds eagerly at construction time to
   * hash the artifact, forgoing skippability. The bundler's declared output
   * shape must match the packaging: a `BundleResult.directory` needs a
   * directory-accepting packaging, a `BundleResult.file` a single-file one
   * (`AssetType.FILE`). The mismatch is caught once the build runs.
   *
   * @default - the source is staged verbatim, with no build step
   */
  readonly bundler?: IAssetBundler;

  /**
   * Identifier used in error messages, so they name the user-facing construct
   * (e.g. the `TerraformAsset`) rather than this internal staging child.
   *
   * @default - the staging construct's own id
   */
  readonly displayName?: string;
}

/**
 * Resolves an asset's identity and stages its content to disk.
 *
 * The hash is available immediately after construction; the filesystem write
 * is deferred to `stage()`, the one window where it is safe. Hashing is
 * cached per synth (see {@link hashCachesByRoot}) so an asset referenced from
 * several places is walked once. Without a bundler, `SOURCE` and `OUTPUT` both
 * hash the source; with one they diverge, as `AssetStagingOptions.bundler`
 * describes.
 */
export class AssetStaging extends Construct implements IAsset {
  private readonly sourcePath: string;
  private readonly displayName: string;
  private readonly ignoreStrategy: IIgnoreStrategy;
  private readonly hasExclusions: boolean;
  private readonly hashCache: Map<string, string>;
  private readonly bundler?: IAssetBundler;
  private readonly assetHashType?: AssetHashType;
  private readonly customAssetHash: boolean;

  /**
   * Whether the `canonicalAssetHashes` feature flag is enabled. Besides
   * selecting the hash scheme (see `resolveAssetHash`), it gates rejecting a
   * symlink that escapes the asset root from a zip archive — see
   * `PackOptions.rejectEscapingSymlinks`.
   */
  private readonly canonicalAssetHashes: boolean;

  /**
   * This asset's hold on an eager `OUTPUT` build, which may be shared.
   * `stage()` packs from it and releases the hold.
   *
   * Undefined on every other path, where the build is deferred or absent.
   */
  private eagerBuild?: SharedBuild;

  /**
   * Set once `stage()` has run, or once the eager build is discarded in favor
   * of a copy, so a second call cannot rebuild. An eager
   * `OUTPUT` build is captured at construction and consumed by the first
   * `stage()`; without this guard a second call would fall through to the
   * deferred build path and stage bytes that no longer match the hash.
   */
  private staged = false;

  public readonly packaging: IAssetPackaging;
  public readonly isDirectory: boolean;
  public readonly assetHash: string;

  public constructor(scope: Construct, id: string, props: AssetStagingOptions) {
    super(scope, id);

    this.sourcePath = props.sourcePath;
    this.displayName = props.displayName ?? id;
    this.packaging = props.packaging;
    this.isDirectory = props.packaging.producesDirectory;
    this.hashCache = hashCacheFor(this.node.root);
    this.bundler = props.bundler;
    this.assetHashType = props.assetHashType;
    this.customAssetHash = props.assetHash !== undefined;
    this.canonicalAssetHashes = !!this.node.tryGetContext(
      CANONICAL_ASSET_HASHES,
    );

    if (props.exclude?.length && props.ignoreStrategy) {
      throw assetStagingConflictingExcludeOptions(this.displayName);
    }
    this.ignoreStrategy =
      props.ignoreStrategy ?? new ExcludeIgnoreStrategy(props.exclude ?? []);
    // A custom strategy is assumed to exclude something; the built-in one only
    // does with a non-empty `exclude`. Drives whether the bundler is handed a
    // materialised filtered copy or the source directly.
    this.hasExclusions =
      props.ignoreStrategy !== undefined || !!props.exclude?.length;

    // Bundler output shape (directory vs file) is only known once `bundle`
    // runs, so its compatibility with the packaging is checked then, not here
    // — a deferred SOURCE build has not run yet at construction time.

    this.assetHash = this.resolveAssetHash(this.displayName, props);
  }

  private resolveAssetHash(id: string, props: AssetStagingOptions): string {
    const { assetHash, assetHashType, extraHash } = props;

    if (assetHash !== undefined) {
      if (
        assetHashType !== undefined &&
        assetHashType !== AssetHashType.CUSTOM
      ) {
        throw assetHashConflictingHashType(id);
      }
      if (!SAFE_ASSET_HASH.test(assetHash)) {
        throw assetHashInvalid(id, assetHash);
      }
      return assetHash;
    }

    switch (assetHashType) {
      case AssetHashType.CUSTOM:
        throw assetHashTypeCustomRequiresHash(id);
      case AssetHashType.SOURCE:
      case AssetHashType.OUTPUT:
      case undefined: {
        const canonical = this.canonicalAssetHashes;
        const archive = this.packaging.omitsDirectoryEntries;
        const salt = this.node.tryGetContext(ASSET_HASH_SALT_CONTEXT_KEY);

        // OUTPUT hashes the built artifact and so must build eagerly, forgoing
        // skippability (#380); every other case hashes the source verbatim.
        const baseHash =
          this.bundler && assetHashType === AssetHashType.OUTPUT
            ? this.hashOutput(canonical, archive, extraHash)
            : this.hashSource(canonical, archive);

        // For SOURCE, folding in bundlerKey is the only way build identity
        // reaches the hash, since the source tree cannot see the build.
        const bundlerKey = this.bundler?.bundlerKey;
        if (!extraHash && !salt && !bundlerKey) {
          return baseHash;
        }
        const folded = crypto.createHash("md5").update(baseHash);
        if (extraHash) {
          folded.update(extraHash);
        }
        if (bundlerKey) {
          folded.update(bundlerKey);
        }
        if (salt) {
          folded.update(String(salt));
        }
        return folded.digest("hex").slice(0, 32).toUpperCase();
      }
      default:
        // Out-of-range value from a non-TypeScript caller.
        throw assetHashTypeUnknown(id, assetHashType);
    }
  }

  /**
   * Key under which assets in one synth produce the same staged artifact, or
   * undefined when the asset must never share one.
   *
   * Everything that can change the staged bytes is part of it: the hash, the
   * packaging, the source path, the ignore settings, the hash scheme and the
   * bundler. An `OUTPUT`-hashed bundler build leaves the bundler out under
   * canonical hashing, because that hash covers the built entries' names,
   * modes and bytes; the legacy hash covers file contents only, so there the
   * bundler stays in the key. Symlink handling is not part of the key:
   * core never follows links, and both assets read one filesystem in one synth.
   *
   * @param packagingId - names the packaging, and the file name for a
   *   non-directory one
   * @internal
   */
  public _matchKey(packagingId: string): string | undefined {
    // Without a cacheKey the ignore behavior cannot be compared.
    if (this.ignoreStrategy.cacheKey === undefined) {
      return undefined;
    }
    let bundler: string | null = "none";
    if (this.bundler) {
      if (
        this.assetHashType === AssetHashType.OUTPUT &&
        this.canonicalAssetHashes
      ) {
        bundler = null;
      } else if (sharesByKey(this.bundler)) {
        bundler = `key:${this.bundler.bundlerKey}`;
      } else {
        bundler = `instance:${bundlerId(this.bundler)}`;
      }
    }
    return JSON.stringify({
      assetHash: this.assetHash,
      packaging: packagingId,
      sourcePath: path.resolve(this.sourcePath),
      ignore: this.ignoreStrategy.cacheKey,
      canonical: this.canonicalAssetHashes,
      bundler,
    });
  }

  /**
   * Whether an artifact this asset reuses from an earlier synth can be shared
   * with other assets. Only a computed hash with a `bundlerKey` covers every
   * build input; a keyless bundler or a caller-supplied `assetHash` can match
   * a stale artifact, which must stay confined to the asset's own folder.
   *
   * @internal
   */
  public get _sharesReusedArtifact(): boolean {
    return !this.customAssetHash && !!this.bundler && sharesByKey(this.bundler);
  }

  /**
   * Release this asset's hold on the eager `OUTPUT` build, for an asset whose
   * artifact is copied from an earlier one instead of staged. The build may be
   * shared; the last release removes its scratch directory.
   *
   * @internal
   */
  public _discardEagerBuild(): void {
    this.releaseEagerBuild();
    this.staged = true;
  }

  /**
   * Hash the source tree, honoring the ignore strategy.
   *
   * Cached per synth so an asset referenced more than once is walked once.
   */
  private hashSource(canonical: boolean, archive: boolean): string {
    // Only cacheable when the ignore strategy can summarize its behavior
    // as a string (see `IIgnoreStrategy.cacheKey`); otherwise every call
    // is treated as unique.
    const cacheKey =
      this.ignoreStrategy.cacheKey !== undefined
        ? JSON.stringify({
            sourcePath: this.sourcePath,
            canonical,
            archive,
            ignore: this.ignoreStrategy.cacheKey,
          })
        : undefined;

    const cached = cacheKey ? this.hashCache.get(cacheKey) : undefined;
    if (cached !== undefined) {
      return cached;
    }

    const hash = hashPath(this.sourcePath, {
      canonical,
      archive,
      shouldExclude: (relativePath, isDirectory) =>
        this.ignoreStrategy.ignores({ relativePath, isDirectory }),
      descendIntoExcludedDirectories:
        this.ignoreStrategy.pruneExcludedDirectories === false,
    });
    if (cacheKey) {
      this.hashCache.set(cacheKey, hash);
    }
    return hash;
  }

  /**
   * Build the bundler's output eagerly and hash the built artifact.
   *
   * The output is stashed for `stage()` to reuse, so the build is not
   * repeated, and a keyed bundler's build is shared with every asset of this
   * synth that has the same build key (see {@link sharedBuildKey}). It is
   * hashed verbatim: `exclude` filters the source a bundler
   * reads, not the artifact it produces.
   */
  private hashOutput(
    canonical: boolean,
    archive: boolean,
    extraHash: string | undefined,
  ): string {
    const buildKey = this.sharedBuildKey(canonical, archive, extraHash);
    const builds = sharedBuildsFor(this.node.root);
    const shared = buildKey !== undefined ? builds.get(buildKey) : undefined;
    if (shared) {
      shared.refs++;
      this.eagerBuild = shared;
      return shared.baseHash;
    }

    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-bundle-"));
    // The exit sweep reclaims it if no holder ever stages it; otherwise the
    // last release through stage() removes and unregisters it.
    registerStrandedScratch(scratch);
    try {
      const { produced, outputType } = this.runBundle(scratch);
      // A single-file artifact is hashed as a file (no archive framing); a
      // directory is hashed as the packaged tree would be.
      const isFile = outputType === BundleOutputType.FILE;
      const baseHash = hashPath(produced, {
        canonical,
        archive: archive && !isFile,
      });
      // Stored only once the build and its hash succeeded, so a failure is
      // never offered to a later asset.
      const build: SharedBuild = {
        scratch,
        produced,
        outputType,
        baseHash,
        refs: 1,
        registry:
          buildKey !== undefined ? { map: builds, key: buildKey } : undefined,
      };
      if (buildKey !== undefined) {
        builds.set(buildKey, build);
      }
      this.eagerBuild = build;
      return baseHash;
    } catch (e) {
      // The build or its hash failed before `eagerBuild` was set, so stage() can never
      // reach this scratch to clean it. Reclaim it now rather than leaving a
      // potentially large tree (node_modules, build caches) to the exit sweep.
      this.cleanupScratch(scratch);
      throw e;
    }
  }

  /**
   * Key under which assets of this synth may share one eager `OUTPUT` build,
   * or undefined when this asset must build for itself.
   *
   * Only a bundler with a `bundlerKey` and an ignore strategy with a
   * `cacheKey` can state that equal inputs give equal builds. The key covers
   * what moves the build or how its result is validated and hashed: bundler,
   * source, ignore settings (and whether the bundler reads a filtered copy),
   * hash scheme, `archive` hashing, file name,
   * packaging shape and `extraHash`. The stack salt is not in it; each asset
   * folds it into its own final hash. A bundler that is not shared by key (see
   * `sharesByKey`) never has a key.
   */
  private sharedBuildKey(
    canonical: boolean,
    archive: boolean,
    extraHash: string | undefined,
  ): string | undefined {
    const bundler = this.bundler;
    const ignore = this.ignoreStrategy.cacheKey;
    if (!bundler || !sharesByKey(bundler) || ignore === undefined) {
      return undefined;
    }
    return JSON.stringify({
      bundlerKey: bundler.bundlerKey,
      extraHash: extraHash ?? null,
      sourcePath: path.resolve(this.sourcePath),
      ignore,
      hasExclusions: this.hasExclusions,
      canonical,
      archive,
      outputFileName: bundler.outputFileName ?? null,
      producesDirectory: this.packaging.producesDirectory,
      acceptsDirectorySource: this.packaging.acceptsDirectorySource,
      extension: this.packaging.extension,
    });
  }

  /**
   * Give up this asset's hold on its eager build; the last holder removes the
   * scratch directory.
   */
  private releaseEagerBuild(): void {
    const build = this.eagerBuild;
    this.eagerBuild = undefined;
    if (!build || --build.refs > 0) {
      return;
    }
    if (build.registry?.map.get(build.registry.key) === build) {
      build.registry.map.delete(build.registry.key);
    }
    this.cleanupScratch(build.scratch);
  }

  /**
   * Run the bundler against the filtered source and return its output.
   *
   * The bundler is handed an absolute `source` (its cwd is its own, so a
   * relative path would resolve elsewhere) that has already had `exclude`
   * applied. Materialising the filtered input here is what makes the bundler
   * read exactly the tree the hash was taken over, which a raw source
   * hand-off would not, since `hashSource` honours `exclude`.
   */
  private runBundle(scratch: string): {
    produced: string;
    outputType: BundleOutputType;
  } {
    const outputDir = path.join(scratch, "output");
    fs.mkdirSync(outputDir);
    const absoluteSource = path.resolve(this.sourcePath);
    const result = this.bundler!.bundle({
      source: this.filteredSource(scratch, absoluteSource),
      originalSource: absoluteSource,
      outputDir,
    });

    // A bare bundler that declines has nothing to fall back to — declining is
    // only meaningful inside a ChainBundler, which consumes it before it
    // reaches here. A non-declined result always carries a path and shape.
    if (result.isDeclined) {
      throw assetStagingBundlerDeclined(this.displayName);
    }
    if (result.path === undefined || result.outputType === undefined) {
      throw assetStagingBundlerOutputNotDirectory(
        this.displayName,
        String(result.path),
      );
    }

    const produced = result.path;
    this.validateOutputShape(produced, result.outputType);
    return { produced, outputType: result.outputType };
  }

  /**
   * Reject a bundler result whose declared shape does not match what is on
   * disk, or does not match the packaging.
   *
   * Catching the mismatch here turns an opaque EISDIR/EPERM at pack time into
   * a clear error naming the packaging the bundler's output shape needs.
   */
  private validateOutputShape(
    produced: string,
    outputType: BundleOutputType,
  ): void {
    const exists = fs.existsSync(produced);
    const stat = exists ? fs.statSync(produced) : undefined;

    if (outputType === BundleOutputType.FILE) {
      if (!stat?.isFile()) {
        throw assetStagingBundlerOutputNotFile(this.displayName, produced);
      }
      if (!this.stagesSingleFile) {
        throw assetStagingBundlerFileOutputNeedsFilePackaging(this.displayName);
      }
      return;
    }

    if (!stat?.isDirectory()) {
      throw assetStagingBundlerOutputNotDirectory(this.displayName, produced);
    }
    if (!this.packaging.acceptsDirectorySource) {
      throw assetStagingBundlerDirectoryOutputNeedsDirectoryPackaging(
        this.displayName,
      );
    }
  }

  /**
   * Whether the packaging stages a single file verbatim (AssetType.FILE).
   *
   * A verbatim-file packaging neither produces a directory nor reads one as
   * its source. Derived from existing `IAssetPackaging` flags so out-of-tree
   * packagings need no new interface member.
   */
  private get stagesSingleFile(): boolean {
    return (
      !this.packaging.producesDirectory &&
      !this.packaging.acceptsDirectorySource
    );
  }

  /**
   * Absolute path to the source the bundler should read.
   *
   * With no exclusions, or with a file source, the resolved source is handed
   * over directly — a file has no children to filter, matching `hashSource`,
   * which only ever applies the ignore strategy to a directory's entries and
   * never to the root itself. Otherwise the excluded source tree is
   * materialised into the scratch directory, so the bundler sees the same
   * file set the hash was taken over.
   */
  private filteredSource(scratch: string, absoluteSource: string): string {
    if (!this.hasExclusions || fs.statSync(absoluteSource).isFile()) {
      return absoluteSource;
    }
    const input = path.join(scratch, "input");
    fs.mkdirSync(input);
    copySync(absoluteSource, input, {
      shouldExclude: (relativePath, isDirectory) =>
        this.ignoreStrategy.ignores({ relativePath, isDirectory }),
      descendIntoExcludedDirectories:
        this.ignoreStrategy.pruneExcludedDirectories === false,
    });
    return input;
  }

  /**
   * Stage the asset's content to `targetPath`.
   *
   * Called from the owning construct's `onSynthesize` hook. Without a bundler
   * the source is packaged verbatim; with one, the bundler's output is, built
   * eagerly for `OUTPUT` hashing or deferred to here for `SOURCE`.
   */
  public stage(targetPath: string): void {
    // Stage exactly once: a rebuild could stage bytes not matching the
    // already-computed hash (see the `staged` field).
    if (this.staged) {
      throw assetStagingAlreadyStaged(this.displayName);
    }
    this.staged = true;

    if (!this.bundler) {
      this.packaging.pack({
        source: this.sourcePath,
        target: targetPath,
        ignoreStrategy: this.ignoreStrategy,
        rejectEscapingSymlinks: this.canonicalAssetHashes,
      });
      return;
    }

    // `OUTPUT` hashing already built the artifact, in this asset's or an
    // earlier sharer's constructor; package that exact result and release this
    // asset's hold on it (the last release removes the scratch), rather than
    // building twice.
    if (this.eagerBuild) {
      try {
        this.packBundlerOutput(this.eagerBuild.produced, targetPath);
      } finally {
        this.releaseEagerBuild();
      }
      return;
    }

    // `SOURCE` hashing defers the build to here.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-bundle-"));
    try {
      const { produced } = this.runBundle(scratch);
      this.packBundlerOutput(produced, targetPath);
    } finally {
      this.cleanupScratch(scratch);
    }
  }

  /**
   * Remove a bundler scratch directory and drop it from the exit-sweep set.
   */
  private cleanupScratch(scratch: string): void {
    fs.rmSync(scratch, { recursive: true, force: true });
    strandedScratchDirs.delete(scratch);
  }

  /**
   * Package a bundler's output into `targetPath`, verbatim.
   *
   * The output's shape was already validated against the packaging in
   * {@link runBundle}, so the packaging handles the source directly — a file
   * source for AssetType.FILE, a directory source otherwise.
   *
   * The ignore strategy is deliberately not applied. `exclude` filters the
   * source a bundler reads, not its product: an install-style bundler
   * (`npm install --production`, `pip install -t`) writes exactly the
   * dependency directory a user excludes from source, and re-applying the
   * exclusion would ship an artifact missing those dependencies.
   */
  private packBundlerOutput(produced: string, targetPath: string): void {
    this.packaging.pack({
      source: produced,
      target: targetPath,
      rejectEscapingSymlinks: this.canonicalAssetHashes,
    });
  }
}

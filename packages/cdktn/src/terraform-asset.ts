// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Construct } from "constructs";
import * as fs from "fs";
import * as path from "path";
import {
  AssetPackaging,
  AssetHashType,
  IAsset,
  IAssetBundler,
  IAssetPackaging,
} from "./assets";
import { AssetStaging, stackRequiresBundling } from "./asset-staging";
import { IIgnoreStrategy } from "./ignore-strategy";
import {
  findStagedArtifact,
  registerStagedArtifact,
} from "./private/staged-artifacts";
import {
  copySync,
  findFileAboveCwd,
  reanchorJunctions,
  renameSyncWithRetry,
  rmSyncWithRetry,
} from "./private/fs";
import { ISynthesisSession } from "./synthesize";
import { addCustomSynthesis } from "./synthesize/synthesizer";
import { TerraformStack } from "./terraform-stack";
import {
  assetBundlerOutputFileNameInvalid,
  assetExpectsDirectory,
  assetOutOfScopeOfCDKTFJson,
  assetStagingBundlerFileOutputNeedsFilePackaging,
  assetTypeNotImplemented,
} from "./errors";

export interface TerraformAssetConfig {
  // path to the file or folder configured. If relative, the path is resolved from the location of cdktf.json
  readonly path: string;
  // file type of the asset, either AssetType.FILE, AssetType.DIRECTORY, AssetType.ARCHIVE
  readonly type?: AssetType;
  // hash value of the asset, if passed will be used as returned assetHash
  readonly assetHash?: string;
  /**
   * How the `assetHash` is derived.
   *
   * `SOURCE` (the default) hashes the source path. `CUSTOM` uses the
   * `assetHash` value verbatim and requires it to be set. `OUTPUT` hashes the
   * source too, unless a `bundler` is set — then it hashes the bundler's
   * built output, which forces an eager build (see `bundler`). A keyed
   * bundler's `bundlerKey` must cover every input of its build under either
   * hash type; under `OUTPUT`, assets with the same key, source, ignore
   * settings, packaging and `extraHash` share one build within a synth.
   *
   * If `assetHash` is set, this must be `undefined` or `AssetHashType.CUSTOM`.
   *
   * @default AssetHashType.SOURCE
   */
  readonly assetHashType?: AssetHashType;

  /**
   * Paths to exclude from the asset, relative to `path`. See
   * `AssetStagingOptions.exclude` for the accepted forms. Both the computed
   * hash and the staged/packed content honor the exclusion. Cannot be
   * combined with `ignoreStrategy`, which replaces this matcher rather than
   * layering on top of it.
   *
   * @default - nothing is excluded
   */
  readonly exclude?: string[];

  /**
   * Exclusion matching, for callers that need `.gitignore` / `.dockerignore`
   * parity (including `!`-negation) rather than the built-in exact-path /
   * suffix / directory matcher. See `AssetStagingOptions.ignoreStrategy`.
   *
   * `!`-negation only takes effect if the strategy also sets
   * `pruneExcludedDirectories: false`; otherwise an excluded directory is
   * pruned before its contents are ever checked against a re-include
   * pattern. See `IIgnoreStrategy.pruneExcludedDirectories`.
   *
   * @default - `exclude` is used with the built-in matcher
   */
  readonly ignoreStrategy?: IIgnoreStrategy;

  /**
   * Extra information to fold into the hash (e.g. build instructions and
   * other inputs).
   *
   * A bundled asset reuses the artifact an earlier synth staged for the same
   * hash, so set this for build inputs the hash cannot see: files outside
   * `path` or excluded from it, a mutable Docker tag such as `node:20`, or
   * which bundler is used and its options when it has no `bundlerKey`. It is
   * ignored when `assetHash` is set; change `assetHash` instead.
   *
   * @default - no extra hash
   */
  readonly extraHash?: string;

  /**
   * A bundler that builds the source into an artifact before staging.
   *
   * Core ships no bundler; implement `IAssetBundler` or use one from a bundler
   * package. Under the default `SOURCE` hashing the build is deferred to synth
   * and stays skippable; `OUTPUT` hashing builds eagerly to hash the artifact.
   * The bundler's output shape must match `type`. See
   * `AssetStagingOptions.bundler`.
   *
   * Under `SOURCE` hashing or a fixed `assetHash`, a synth keeps the artifact
   * already staged for the same hash and `type`. See `extraHash` for inputs
   * the hash cannot see; deleting the output directory also forces a rebuild.
   *
   * Within one synth, assets with the same source, hash, packaging,
   * `bundlerKey` (or the same bundler object, when it has no key) and
   * exclude/ignore settings build once; the others copy the staged result. An
   * `ignoreStrategy` without a `cacheKey` opts out of sharing. Under `OUTPUT`
   * hashing a keyed bundler builds once per app for such assets (with the
   * same `extraHash`), so its `bundlerKey` must cover every input of its build;
   * a keyless one builds per asset, and identical outputs are packed once.
   *
   * @default - the source is staged verbatim, with no build step
   */
  readonly bundler?: IAssetBundler;
}

export enum AssetType {
  FILE,
  DIRECTORY,
  ARCHIVE,
}

// Base name for a packaged (non-directory, non-verbatim-file) artifact. The
// packaging's `extension` is appended, so a zip stays `archive.zip` and a
// future `tar.bz2` packaging would be `archive.tar.bz2` with no change here.
const ARCHIVE_BASENAME = "archive";
const ASSETS_DIRECTORY = "assets";

// A bundler's outputFileName becomes a path segment under the asset's hash
// directory (see `path`/`fileName`), so it must be a plain file name that
// cannot traverse or absolutize. Rejects empty, `.`, `..`, and any `/` or `\`.
const SAFE_OUTPUT_FILE_NAME = /^(?!\.\.?$)[^/\\]+$/;

/**
 * Maps each `AssetType` to how it is written to disk at synthesis time.
 *
 * Internal only: a future format is added by changing this map's values,
 * without any change to the public `AssetType` surface.
 */
const PACKAGING_BY_TYPE: Record<AssetType, IAssetPackaging> = {
  [AssetType.FILE]: AssetPackaging.FILE,
  [AssetType.DIRECTORY]: AssetPackaging.DIRECTORY,
  [AssetType.ARCHIVE]: AssetPackaging.ZIP,
};

/**
 * A local file or directory that is hashed and copied into the stack's output directory at synthesis, optionally
 * built by a bundler and packaged as an archive, so other resources can reference it by path.
 */
export class TerraformAsset extends Construct implements IAsset {
  private stack: TerraformStack;
  private sourcePath: string;
  // hash value of the asset that can be passed to consuming constructs (e.g. to not recreate a lambda function in case the underlying files did not change)
  public readonly assetHash: string;
  // file type of the asset, either AssetType.FILE, AssetType.DIRECTORY, AssetType.ARCHIVE
  public type: AssetType;
  // owns hashing and packing; `AssetStaging` also validates a custom `assetHash`
  private readonly staging: AssetStaging;
  // set when a bundler builds the artifact; names a single-file result
  private readonly bundler?: IAssetBundler;
  // true when the hash is known before the build, so a staged artifact can be reused
  private readonly reusesStagedArtifact: boolean;

  /**
   * A Terraform Asset takes a file or directory outside of the CDK Terrain context and moves it into it.
   *
   * Assets copy referenced files into the stacks context for further usage in other resources.
   */
  constructor(scope: Construct, id: string, config: TerraformAssetConfig) {
    super(scope, id);

    this.stack = TerraformStack.of(this);

    if (path.isAbsolute(config.path)) {
      this.sourcePath = config.path;
    } else {
      const cdktfJsonPath =
        scope.node.tryGetContext("cdktfJsonPath") ??
        findFileAboveCwd("cdktf.json");
      if (cdktfJsonPath) {
        // Relative paths are always considered to be relative to cdktf.json, but operations are performed relative to process.cwd
        const absolutePath = path.resolve(
          path.dirname(cdktfJsonPath),
          config.path,
        );
        this.sourcePath = path.relative(process.cwd(), absolutePath);
      } else {
        throw assetOutOfScopeOfCDKTFJson(id, config.path);
      }
    }

    const stat = fs.statSync(this.sourcePath);
    const inferredType = stat.isFile() ? AssetType.FILE : AssetType.DIRECTORY;
    this.type = config.type ?? inferredType;

    // Without a bundler the source is staged verbatim, so its shape must match
    // the type. A bundler decouples them, so the check moves to the bundler
    // output shape, validated in AssetStaging once the build runs.
    if (!config.bundler && stat.isFile() !== (this.type === AssetType.FILE)) {
      throw assetExpectsDirectory(id, config.path);
    }

    this.bundler = config.bundler;
    this.reusesStagedArtifact =
      !!config.bundler && config.assetHashType !== AssetHashType.OUTPUT;

    const outputFileName = config.bundler?.outputFileName;
    if (outputFileName !== undefined) {
      if (!SAFE_OUTPUT_FILE_NAME.test(outputFileName)) {
        throw assetBundlerOutputFileNameInvalid(id, outputFileName);
      }
      // outputFileName is declared statically, so a bundler that sets it is
      // announcing FILE output. Catch a FILE/packaging mismatch now rather
      // than after a (possibly minutes-long) build; validateOutputShape stays
      // the backstop for the dynamic case where the shape is only known once
      // bundle() returns.
      if (this.type !== AssetType.FILE) {
        throw assetStagingBundlerFileOutputNeedsFilePackaging(id);
      }
    }

    this.staging = new AssetStaging(this, "Staging", {
      sourcePath: this.sourcePath,
      displayName: id,
      packaging: this.packaging,
      assetHash: config.assetHash,
      assetHashType: config.assetHashType,
      exclude: config.exclude,
      ignoreStrategy: config.ignoreStrategy,
      extraHash: config.extraHash,
      bundler: config.bundler,
    });
    this.assetHash = this.staging.assetHash;

    addCustomSynthesis(this, {
      onSynthesize: this._onSynthesize.bind(this),
    });
  }

  private get namedFolder(): string {
    return path.posix.join(
      ASSETS_DIRECTORY,
      this.stack.getLogicalId(this.node),
    );
  }

  /**
   * How this asset is written to disk. The layout (directory vs single file)
   * and the artifact name are derived from this rather than from `type`
   * directly, so the two never disagree.
   */
  private get packaging(): IAssetPackaging {
    const packaging = PACKAGING_BY_TYPE[this.type];
    if (!packaging) {
      throw assetTypeNotImplemented();
    }
    return packaging;
  }

  /**
   * The path relative to the root of the terraform directory in posix format
   * Use this property to reference the asset
   */
  public get path(): string {
    return path.posix.join(
      this.namedFolder, // readable name
      this.assetHash, // hash depending on content so that path changes if content changes
      // A directory-producing packaging has no file segment; anything else
      // contributes its artifact name.
      this.packaging.producesDirectory ? "" : this.fileName,
    );
  }

  /**
   * Name of the asset
   */
  public get fileName(): string {
    const { extension } = this.packaging;
    // Repackaged artifacts (extension set) get a stable base + extension.
    if (extension) {
      return `${ARCHIVE_BASENAME}${extension}`;
    }
    // A single-file bundler artifact uses the name the bundler declares,
    // falling back to the source basename.
    if (this.bundler?.outputFileName) {
      return this.bundler.outputFileName;
    }
    return path.basename(this.sourcePath);
  }

  private _onSynthesize(session: ISynthesisSession) {
    // The stack manifest is still produced for every stack regardless (the
    // CLI needs it for the full dependency graph); staging below is skipped
    // in full for a stack the CLI selector excludes — not just its bundler
    // build, but also a verbatim FILE/DIRECTORY copy or ARCHIVE zip, since
    // none of it is needed for a stack that will not be applied.
    //
    // This leaves the excluded stack's `cdk.tf.json` naming an asset path
    // that is not staged this synth. A later `--skip-synth` run against that
    // stack reads the stale manifest and fails on the missing (or outdated)
    // path; re-running the full synth before `--skip-synth` picks it up.
    if (!stackRequiresBundling(this, this.stack.node.id)) {
      return;
    }

    const stackManifest = session.manifest.forStack(this.stack);
    const basePath = path.join(
      session.manifest.outdir,
      stackManifest.synthesizedStackPath,
      "..",
    );

    // Cleanup assets staged for previous hashes
    const namedFolder = path.join(basePath, this.namedFolder);
    const hashFolder = path.join(namedFolder, this.assetHash);
    // Records how the artifact in the hash folder was packaged, which the
    // hash does not cover: ARCHIVE and DIRECTORY share a hash.
    const packagingFile = `${hashFolder}.json`;
    if (fs.existsSync(namedFolder)) {
      for (const entry of fs.readdirSync(namedFolder)) {
        if (entry !== this.assetHash && entry !== `${this.assetHash}.json`) {
          rmSyncWithRetry(path.join(namedFolder, entry));
        }
      }
    }

    // SOURCE and CUSTOM hashes are known before the build, so an artifact
    // already staged for this hash and packaging is what the bundler would
    // build again.
    const targetPath = path.join(basePath, this.path);
    // A directory artifact has no file name, so moving its source does not
    // rebuild it.
    const stagedPackaging = JSON.stringify({
      type: AssetType[this.type],
      fileName: this.packaging.producesDirectory ? undefined : this.fileName,
    });
    const matchKey = this.staging._matchKey(stagedPackaging);
    const root = this.node.root;
    if (
      this.reusesStagedArtifact &&
      fs.existsSync(targetPath) &&
      fs.existsSync(packagingFile) &&
      fs.readFileSync(packagingFile, "utf8") === stagedPackaging
    ) {
      if (matchKey && this.staging._sharesReusedArtifact) {
        registerStagedArtifact(root, matchKey, targetPath);
      }
      return;
    }
    fs.rmSync(packagingFile, { force: true });

    // An artifact an identical asset staged earlier this synth is copied
    // rather than built or packed again (an `OUTPUT`-hashed build has already
    // run, in the constructor). An asset never copies from its own
    // path: a repeated synth of one app finds it registered, and it is about
    // to be replaced.
    const registered = matchKey
      ? findStagedArtifact(root, matchKey)
      : undefined;
    const donor =
      registered !== undefined &&
      path.resolve(registered) !== path.resolve(targetPath)
        ? registered
        : undefined;
    const write = (dest: string) => {
      if (donor === undefined) {
        this.staging.stage(dest);
      } else if (this.packaging.producesDirectory) {
        copySync(donor, dest);
      } else {
        fs.copyFileSync(donor, dest);
      }
    };
    if (donor !== undefined) {
      this.staging._discardEagerBuild();
    }

    if (!this.reusesStagedArtifact) {
      fs.rmSync(hashFolder, { recursive: true, force: true });
      if (this.packaging.producesDirectory) {
        fs.mkdirSync(targetPath, { recursive: true });
      } else {
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      }
      write(targetPath);
      if (matchKey) {
        registerStagedArtifact(root, matchKey, targetPath);
      }
      return;
    }

    // Stage next to the hash folder and move it into place only once staging
    // succeeded, so a failed or interrupted build never leaves a folder that
    // a later synth would reuse.
    const stagingFolder = `${hashFolder}.staging`;
    fs.mkdirSync(stagingFolder, { recursive: true });
    try {
      write(
        this.packaging.producesDirectory
          ? stagingFolder
          : path.join(stagingFolder, this.fileName),
      );
      rmSyncWithRetry(hashFolder);
      renameSyncWithRetry(stagingFolder, hashFolder);
      // A directory artifact's win32 junction fallback (copySync's
      // createLink) bakes stagingFolder's absolute path into the junction;
      // the rename above moves the folder without rewriting that text.
      if (this.packaging.producesDirectory) {
        reanchorJunctions(hashFolder, stagingFolder);
      }
    } catch (err) {
      try {
        rmSyncWithRetry(stagingFolder);
      } catch {
        // The next synth sweeps it; the build error is the one to report.
      }
      throw err;
    }
    fs.writeFileSync(packagingFile, stagedPackaging);
    if (matchKey) {
      registerStagedArtifact(root, matchKey, targetPath);
    }
  }
}

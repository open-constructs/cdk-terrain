// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
// Assets with the same source, hash, packaging and bundler build and pack
// once per synth; every asset still gets its own staged artifact.
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  AssetHashType,
  AssetType,
  BundleResult,
  IAssetBundler,
  Testing,
  TerraformAsset,
  TerraformAssetConfig,
  TerraformStack,
} from "../src";
import { CANONICAL_ASSET_HASHES } from "../src/features";

const tempDir = () =>
  fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-asset-dedup-test-"));

// Counts its own runs; `built` is the file content it produces.
const countingBundler = (bundlerKey?: string, built = "built") => {
  const bundler = {
    runs: 0,
    bundlerKey,
    bundle: (opts: { outputDir: string }) => {
      bundler.runs++;
      fs.writeFileSync(path.join(opts.outputDir, "index.txt"), built);
      return BundleResult.directory(opts.outputDir);
    },
  };
  return bundler;
};

describe("identical TerraformAssets in one synth", () => {
  let srcDir: string;
  let outdir: string;

  beforeEach(() => {
    srcDir = tempDir();
    fs.writeFileSync(path.join(srcDir, "a.txt"), "content");
    outdir = tempDir();
  });

  afterEach(() => {
    fs.rmSync(srcDir, { recursive: true, force: true });
    fs.rmSync(outdir, { recursive: true, force: true });
  });

  const newApp = (canonical = true) =>
    Testing.app({
      outdir,
      context: { [CANONICAL_ASSET_HASHES]: canonical ? "true" : "false" },
    });

  const addAssets = (
    stack: TerraformStack,
    count: number,
    config: (i: number) => Partial<TerraformAssetConfig>,
    prefix = "asset",
  ) =>
    Array.from(
      { length: count },
      (_, i) =>
        new TerraformAsset(stack, `${prefix}${i}`, {
          path: srcDir,
          type: AssetType.ARCHIVE,
          ...config(i),
        }),
    );

  const staged = (asset: TerraformAsset) =>
    path.join(outdir, "stacks", TerraformStack.of(asset).node.id, asset.path);

  const bytes = (asset: TerraformAsset) => fs.readFileSync(staged(asset));

  test("seven assets with separate bundler instances of one bundlerKey build once and stage identical bytes", () => {
    const app = newApp();
    const stack = new TerraformStack(app, "s");
    const bundlers = Array.from({ length: 7 }, () => countingBundler("k"));
    const assets = addAssets(stack, 7, (i) => ({ bundler: bundlers[i] }));
    app.synth();

    expect(bundlers.reduce((n, b) => n + b.runs, 0)).toBe(1);
    expect(new Set(assets.map(staged)).size).toBe(7);
    for (const asset of assets) {
      expect(bytes(asset).equals(bytes(assets[0]))).toBe(true);
    }
  });

  test("the same keyed assets across two stacks build once", () => {
    const app = newApp();
    const bundlers = Array.from({ length: 4 }, () => countingBundler("k"));
    const assets = [
      ...addAssets(new TerraformStack(app, "s1"), 2, (i) => ({
        bundler: bundlers[i],
      })),
      ...addAssets(new TerraformStack(app, "s2"), 2, (i) => ({
        bundler: bundlers[i + 2],
      })),
    ];
    app.synth();

    expect(bundlers.reduce((n, b) => n + b.runs, 0)).toBe(1);
    for (const asset of assets) {
      expect(bytes(asset).equals(bytes(assets[0]))).toBe(true);
    }
  });

  test("keyless bundlers share a build only when it is the same instance", () => {
    const app = newApp();
    const stack = new TerraformStack(app, "s");
    const separate = Array.from({ length: 3 }, () => countingBundler());
    addAssets(stack, 3, (i) => ({ bundler: separate[i] }), "separate");
    const shared = countingBundler();
    const sharedAssets = addAssets(
      stack,
      3,
      () => ({ bundler: shared }),
      "shared",
    );
    app.synth();

    expect(separate.map((b) => b.runs)).toEqual([1, 1, 1]);
    expect(shared.runs).toBe(1);
    for (const asset of sharedAssets) {
      expect(fs.existsSync(staged(asset))).toBe(true);
    }
  });

  test("a custom hash shared by assets with different excludes is not shared", () => {
    fs.writeFileSync(path.join(srcDir, "b.txt"), "other");
    const app = newApp();
    const stack = new TerraformStack(app, "s");
    const [excluding, including] = addAssets(stack, 2, (i) => ({
      type: AssetType.DIRECTORY,
      assetHash: "same",
      exclude: i === 0 ? ["b.txt"] : undefined,
    }));
    app.synth();

    expect(fs.readdirSync(staged(excluding)).sort()).toEqual(["a.txt"]);
    expect(fs.readdirSync(staged(including)).sort()).toEqual([
      "a.txt",
      "b.txt",
    ]);
  });

  test("ARCHIVE and DIRECTORY assets of one source each get their own shape", () => {
    const app = newApp();
    const stack = new TerraformStack(app, "s");
    const bundler = () => countingBundler("k");
    const archive = new TerraformAsset(stack, "archive", {
      path: srcDir,
      type: AssetType.ARCHIVE,
      bundler: bundler(),
    });
    const directory = new TerraformAsset(stack, "directory", {
      path: srcDir,
      type: AssetType.DIRECTORY,
      bundler: bundler(),
    });
    expect(directory.assetHash).toBe(archive.assetHash);
    app.synth();

    expect(fs.statSync(staged(archive)).isFile()).toBe(true);
    expect(staged(archive).endsWith("archive.zip")).toBe(true);
    expect(
      fs.readFileSync(path.join(staged(directory), "index.txt"), "utf8"),
    ).toBe("built");
  });

  describe("OUTPUT hashing", () => {
    let scratchRoot: string;
    // os.tmpdir() reads TMPDIR on POSIX but TEMP/TMP on win32.
    const tmpVars = ["TMPDIR", "TEMP", "TMP"];
    let previousTmp: Record<string, string | undefined>;

    beforeEach(() => {
      previousTmp = Object.fromEntries(tmpVars.map((k) => [k, process.env[k]]));
      scratchRoot = tempDir();
      for (const k of tmpVars) process.env[k] = scratchRoot;
    });

    afterEach(() => {
      for (const k of tmpVars) {
        if (previousTmp[k] === undefined) {
          delete process.env[k];
        } else {
          process.env[k] = previousTmp[k];
        }
      }
      fs.rmSync(scratchRoot, { recursive: true, force: true });
    });

    test("keyless bundlers with identical output each build, stage the same bytes and leave no scratch", () => {
      const app = newApp();
      const stack = new TerraformStack(app, "s");
      const bundlers = [countingBundler(), countingBundler()];
      const assets = addAssets(stack, 2, (i) => ({
        bundler: bundlers[i],
        assetHashType: AssetHashType.OUTPUT,
      }));
      app.synth();

      expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
      expect(assets[1].assetHash).toBe(assets[0].assetHash);
      expect(bytes(assets[1]).equals(bytes(assets[0]))).toBe(true);
      expect(fs.readdirSync(scratchRoot)).toEqual([]);
    });

    test("different outputs are never confused", () => {
      const app = newApp();
      const stack = new TerraformStack(app, "s");
      const bundlers = [
        countingBundler(undefined, "one"),
        countingBundler(undefined, "two"),
      ];
      const assets = addAssets(stack, 2, (i) => ({
        type: AssetType.DIRECTORY,
        bundler: bundlers[i],
        assetHashType: AssetHashType.OUTPUT,
      }));
      app.synth();

      expect(assets[1].assetHash).not.toBe(assets[0].assetHash);
      expect(
        fs.readFileSync(path.join(staged(assets[0]), "index.txt"), "utf8"),
      ).toBe("one");
      expect(
        fs.readFileSync(path.join(staged(assets[1]), "index.txt"), "utf8"),
      ).toBe("two");
    });
  });

  describe("with canonicalAssetHashes off", () => {
    test("keyed SOURCE assets still build once and stage identical bytes", () => {
      const app = newApp(false);
      const stack = new TerraformStack(app, "s");
      const bundlers = Array.from({ length: 3 }, () => countingBundler("k"));
      const assets = addAssets(stack, 3, (i) => ({ bundler: bundlers[i] }));
      app.synth();

      expect(bundlers.reduce((n, b) => n + b.runs, 0)).toBe(1);
      for (const asset of assets) {
        expect(bytes(asset).equals(bytes(assets[0]))).toBe(true);
      }
    });

    test.each([AssetType.ARCHIVE, AssetType.DIRECTORY])(
      "OUTPUT assets with different outputs are never confused (%s)",
      (type) => {
        const app = newApp(false);
        const stack = new TerraformStack(app, "s");
        const bundlers = [
          countingBundler(undefined, "one"),
          countingBundler(undefined, "two"),
        ];
        const assets = addAssets(stack, 2, (i) => ({
          type,
          bundler: bundlers[i],
          assetHashType: AssetHashType.OUTPUT,
        }));
        app.synth();

        const content = (a: TerraformAsset) =>
          type === AssetType.DIRECTORY
            ? fs.readFileSync(path.join(staged(a), "index.txt"), "utf8")
            : bytes(a).toString("latin1");
        expect(content(assets[0])).not.toBe(content(assets[1]));
        if (type === AssetType.DIRECTORY) {
          expect(content(assets[0])).toBe("one");
          expect(content(assets[1])).toBe("two");
        }
      },
    );

    test("OUTPUT assets with identical output each stage the same bytes", () => {
      const app = newApp(false);
      const stack = new TerraformStack(app, "s");
      const bundlers = [countingBundler(), countingBundler()];
      const assets = addAssets(stack, 2, (i) => ({
        bundler: bundlers[i],
        assetHashType: AssetHashType.OUTPUT,
      }));
      app.synth();

      expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
      expect(bytes(assets[1]).equals(bytes(assets[0]))).toBe(true);
    });
  });

  test("a later synth copies from an artifact an earlier synth staged", () => {
    const first = countingBundler("k");
    const firstApp = newApp();
    addAssets(new TerraformStack(firstApp, "s"), 1, () => ({ bundler: first }));
    firstApp.synth();
    expect(first.runs).toBe(1);

    const second = [countingBundler("k"), countingBundler("k")];
    const app = newApp();
    const assets = addAssets(new TerraformStack(app, "s"), 2, (i) => ({
      bundler: second[i],
    }));
    app.synth();

    expect(second.map((b) => b.runs)).toEqual([0, 0]);
    expect(bytes(assets[1]).equals(bytes(assets[0]))).toBe(true);
  });

  describe("prebuilt output staged without a bundler", () => {
    test.each([
      ["SOURCE hash", {}],
      ["CUSTOM hash from a task runner", { assetHash: "task-runner-hash" }],
    ])("assets on one dist directory all stage it (%s)", (_, extra) => {
      const app = newApp();
      const stack = new TerraformStack(app, "s");
      const assets = addAssets(stack, 4, () => extra);
      app.synth();

      expect(new Set(assets.map((a) => a.assetHash)).size).toBe(1);
      for (const asset of assets) {
        expect(bytes(asset).equals(bytes(assets[0]))).toBe(true);
      }
    });
  });

  test("an IAssetBundler instance is not modified by sharing", () => {
    const app = newApp();
    const stack = new TerraformStack(app, "s");
    const bundler: IAssetBundler = countingBundler();
    const before = Object.keys(bundler);
    addAssets(stack, 2, () => ({ bundler }));
    app.synth();

    expect(Object.keys(bundler)).toEqual(before);
  });
});

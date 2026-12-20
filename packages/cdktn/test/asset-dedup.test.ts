// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
// Assets with the same source, hash, packaging and bundler build and pack
// once per synth; every asset still gets its own staged artifact.
/* eslint-disable jest/no-standalone-expect, jest/no-conditional-expect, jest/expect-expect --
   the case tables hand their verification to the test body as closures, and
   the symlink test is skipped on win32 through an aliased `test`. */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  AssetHashType,
  AssetType,
  BundlerKey,
  BundleResult,
  ChainBundler,
  IIgnoreStrategy,
  Testing,
  TerraformAsset,
  TerraformAssetConfig,
  TerraformStack,
} from "../src";
import { CANONICAL_ASSET_HASHES } from "../src/features";

const tempDir = () =>
  fs.mkdtempSync(path.join(os.tmpdir(), "cdktn-asset-dedup-test-"));

interface CountingBundlerOptions {
  bundlerKey?: string;
  // File name and content the bundler writes; `content` may be changed later.
  content?: string;
  entryName?: string;
  // Produce a single-file artifact named `outputFileName` instead of a directory.
  outputFileName?: string;
  failOnFirstRun?: boolean;
}

// Counts its own runs.
const countingBundler = (o: CountingBundlerOptions = {}) => {
  const bundler = {
    runs: 0,
    // Scratch directory of every run (the parent of the output dir handed to
    // the bundler), so tests can check what synth left behind.
    scratches: [] as string[],
    content: o.content ?? "built",
    bundlerKey: o.bundlerKey,
    outputFileName: o.outputFileName,
    bundle: (opts: { outputDir: string }) => {
      bundler.runs++;
      bundler.scratches.push(path.dirname(opts.outputDir));
      if (o.failOnFirstRun && bundler.runs === 1) {
        throw new Error("bundler boom");
      }
      if (o.outputFileName) {
        const file = path.join(opts.outputDir, o.outputFileName);
        fs.writeFileSync(file, bundler.content);
        return BundleResult.file(file);
      }
      fs.writeFileSync(
        path.join(opts.outputDir, o.entryName ?? "index.txt"),
        bundler.content,
      );
      return BundleResult.directory(opts.outputDir);
    },
  };
  return bundler;
};
const keyed = (content?: string) =>
  countingBundler({ bundlerKey: "k", content });
// Scratch directories the given bundlers' runs left on disk.
const leftover = (...bundlers: { scratches: string[] }[]) =>
  bundlers.flatMap((b) => b.scratches).filter((d) => fs.existsSync(d));
const totalRuns = (bundlers: { runs: number }[]) =>
  bundlers.reduce((n, b) => n + b.runs, 0);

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
      // Testing.app would otherwise force every future flag on.
      enableFutureFlags: false,
      context: { [CANONICAL_ASSET_HASHES]: canonical },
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
  const read = (asset: TerraformAsset, name = "index.txt") =>
    fs.readFileSync(path.join(staged(asset), name), "utf8");
  const listing = (asset: TerraformAsset) =>
    fs.readdirSync(staged(asset)).sort();
  const expectAllIdentical = (assets: TerraformAsset[]) => {
    for (const asset of assets) {
      expect(bytes(asset).equals(bytes(assets[0]))).toBe(true);
    }
  };

  describe("matching assets build once", () => {
    test("seven assets with separate bundler instances of one bundlerKey build once and stage identical bytes", () => {
      const app = newApp();
      const stack = new TerraformStack(app, "s");
      const bundlers = Array.from({ length: 7 }, () => keyed());
      const assets = addAssets(stack, 7, (i) => ({ bundler: bundlers[i] }));
      app.synth();

      expect(totalRuns(bundlers)).toBe(1);
      expectAllIdentical(assets);
    });

    test("the same keyed assets across two stacks build once", () => {
      const app = newApp();
      const bundlers = Array.from({ length: 4 }, () => keyed());
      const assets = [
        ...addAssets(new TerraformStack(app, "s1"), 2, (i) => ({
          bundler: bundlers[i],
        })),
        ...addAssets(new TerraformStack(app, "s2"), 2, (i) => ({
          bundler: bundlers[i + 2],
        })),
      ];
      app.synth();

      expect(totalRuns(bundlers)).toBe(1);
      expectAllIdentical(assets);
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
      expectAllIdentical(sharedAssets);
    });

    test("a frozen bundler can be shared", () => {
      let runs = 0;
      const bundler = Object.freeze({
        bundle: (opts: { outputDir: string }) => {
          runs++;
          fs.writeFileSync(path.join(opts.outputDir, "index.txt"), "built");
          return BundleResult.directory(opts.outputDir);
        },
      });
      const app = newApp();
      const assets = addAssets(new TerraformStack(app, "s"), 2, () => ({
        bundler,
      }));
      app.synth();

      expect(runs).toBe(1);
      expectAllIdentical(assets);
    });

    test("keyed SOURCE assets also build once with canonicalAssetHashes off", () => {
      const app = newApp(false);
      const stack = new TerraformStack(app, "s");
      const bundlers = Array.from({ length: 3 }, () => keyed());
      const assets = addAssets(stack, 3, (i) => ({ bundler: bundlers[i] }));
      app.synth();

      expect(totalRuns(bundlers)).toBe(1);
      expectAllIdentical(assets);
    });
  });

  describe("assets that must not share", () => {
    const srcDir2 = () => {
      const dir = tempDir();
      fs.writeFileSync(path.join(dir, "b.txt"), "other");
      return dir;
    };
    // Each case adds assets, and returns what to verify after the synth.
    type Case = (
      app: ReturnType<typeof newApp>,
      stack: TerraformStack,
    ) => () => void;
    const cases: [string, Case][] = [
      [
        "different bundlerKey over one source",
        (_app, stack) => {
          const bundlers = [
            countingBundler({ bundlerKey: "k1" }),
            countingBundler({ bundlerKey: "k2" }),
          ];
          addAssets(stack, 2, (i) => ({ bundler: bundlers[i] }));
          return () => expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
        },
      ],
      [
        "one CUSTOM hash over two source directories",
        (_app, stack) => {
          const other = srcDir2();
          const assets = [srcDir, other].map(
            (p, i) =>
              new TerraformAsset(stack, `a${i}`, {
                path: p,
                type: AssetType.DIRECTORY,
                assetHash: "same",
              }),
          );
          return () => {
            fs.rmSync(other, { recursive: true, force: true });
            expect(listing(assets[0])).toEqual(["a.txt"]);
            expect(listing(assets[1])).toEqual(["b.txt"]);
            expect(read(assets[1], "b.txt")).toBe("other");
          };
        },
      ],
      [
        "one CUSTOM hash over one source with different excludes",
        (_app, stack) => {
          fs.writeFileSync(path.join(srcDir, "b.txt"), "other");
          const assets = addAssets(stack, 2, (i) => ({
            type: AssetType.DIRECTORY,
            assetHash: "same",
            exclude: i === 0 ? ["b.txt"] : undefined,
          }));
          return () => {
            expect(listing(assets[0])).toEqual(["a.txt"]);
            expect(listing(assets[1])).toEqual(["a.txt", "b.txt"]);
          };
        },
      ],
      [
        "an ignoreStrategy without a cacheKey",
        (_app, stack) => {
          const ignoreStrategy: IIgnoreStrategy = { ignores: () => false };
          const bundlers = Array.from({ length: 3 }, () => keyed());
          addAssets(stack, 3, (i) => ({
            bundler: bundlers[i],
            ignoreStrategy,
          }));
          return () => expect(totalRuns(bundlers)).toBe(3);
        },
      ],
      [
        "different file names for a FILE artifact",
        (_app, stack) => {
          const bundlers = ["one.zip", "two.zip"].map((outputFileName) =>
            countingBundler({
              bundlerKey: "k",
              outputFileName,
              content: outputFileName,
            }),
          );
          const assets = addAssets(stack, 2, (i) => ({
            type: AssetType.FILE,
            bundler: bundlers[i],
          }));
          return () => {
            expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
            expect(path.basename(staged(assets[0]))).toBe("one.zip");
            expect(path.basename(staged(assets[1]))).toBe("two.zip");
            expect(bytes(assets[1]).toString()).toBe("two.zip");
          };
        },
      ],
      [
        "stacks whose canonicalAssetHashes context differs",
        (app) => {
          const stacks = [true, false].map((value, i) => {
            const stack = new TerraformStack(app, `ctx${i}`);
            stack.node.setContext(CANONICAL_ASSET_HASHES, value);
            return stack;
          });
          const bundlers = [keyed(), keyed()];
          const assets = stacks.map(
            (stack, i) =>
              new TerraformAsset(stack, "a", {
                path: srcDir,
                type: AssetType.ARCHIVE,
                bundler: bundlers[i],
              }),
          );
          return () => {
            expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
            for (const asset of assets) {
              expect(fs.statSync(staged(asset)).isFile()).toBe(true);
            }
          };
        },
      ],
    ];

    test.each(cases)("%s", (_name, build) => {
      const app = newApp();
      const verify = build(app, new TerraformStack(app, "s"));
      app.synth();
      verify();
    });
  });

  describe("ARCHIVE and DIRECTORY assets of one source", () => {
    test.each([
      [[AssetType.ARCHIVE, AssetType.DIRECTORY]],
      [[AssetType.DIRECTORY, AssetType.ARCHIVE]],
    ])("each get their own shape, declared in order %j", (types) => {
      const app = newApp();
      const stack = new TerraformStack(app, "s");
      const [first, second] = types.map(
        (type, i) =>
          new TerraformAsset(stack, `asset${i}`, {
            path: srcDir,
            type,
            bundler: keyed(),
          }),
      );
      expect(second.assetHash).toBe(first.assetHash);
      app.synth();

      for (const [asset, type] of [
        [first, types[0]],
        [second, types[1]],
      ] as const) {
        if (type === AssetType.ARCHIVE) {
          expect(staged(asset).endsWith("archive.zip")).toBe(true);
          expect(bytes(asset).subarray(0, 2).toString()).toBe("PK");
        } else {
          expect(read(asset)).toBe("built");
        }
      }
    });
  });

  describe("OUTPUT hashing", () => {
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
      expectAllIdentical(assets);
      expect(leftover(...bundlers)).toEqual([]);
    });

    describe("keyed bundlers build once per app", () => {
      const dirType = () => ({ type: AssetType.DIRECTORY });
      const outputAssets = (
        stack: TerraformStack,
        bundlers: { runs: number }[],
        config: (i: number) => Partial<TerraformAssetConfig> = () => ({}),
        prefix = "asset",
      ) =>
        addAssets(
          stack,
          bundlers.length,
          (i) => ({
            bundler: bundlers[i] as any,
            assetHashType: AssetHashType.OUTPUT,
            ...config(i),
          }),
          prefix,
        );

      test("seven separate instances of one bundlerKey run once, stage identical bytes and leave no scratch", () => {
        const app = newApp();
        const bundlers = Array.from({ length: 7 }, () => keyed());
        const assets = outputAssets(new TerraformStack(app, "s"), bundlers);
        app.synth();

        expect(totalRuns(bundlers)).toBe(1);
        for (const asset of assets) {
          expect(asset.assetHash).toBe(assets[0].assetHash);
        }
        expectAllIdentical(assets);
        expect(leftover(...bundlers)).toEqual([]);
      });

      const declinedLeg = () => ({
        bundlerKey: "docker::abc",
        bundle: () => BundleResult.declined(),
      });
      const mixed = (leg: unknown) =>
        ChainBundler.of(declinedLeg(), leg as any);
      const chainShapes: [string, (leg: unknown) => any][] = [
        ["a mixed chain", mixed],
        [
          "a mixed chain nested in a keyed chain",
          (leg) => ChainBundler.of(mixed(leg), keyed()),
        ],
      ];

      describe.each(chainShapes)("%s", (_name, makeChain) => {
        test.each([
          [AssetHashType.OUTPUT, true],
          [AssetHashType.OUTPUT, false],
          [AssetHashType.SOURCE, true],
          [AssetHashType.SOURCE, false],
        ])(
          "keeps its v0.25 bundlerKey but is never shared by it (%s, canonical %s)",
          (assetHashType, canonical) => {
            const app = newApp(canonical);
            const legs = [
              countingBundler({ content: "built-A" }),
              countingBundler({ content: "built-B" }),
            ];
            const bundlers = legs.map((leg) => makeChain(leg));
            const assets = addAssets(new TerraformStack(app, "s"), 2, (i) => ({
              bundler: bundlers[i],
              assetHashType,
              type: AssetType.DIRECTORY,
            }));
            app.synth();

            expect(bundlers[0].bundlerKey).toBe(bundlers[1].bundlerKey);
            expect(legs.map((l) => l.runs)).toEqual([1, 1]);
            expect(read(assets[0])).toBe("built-A");
            expect(read(assets[1])).toBe("built-B");
            expect(leftover(...legs)).toEqual([]);
          },
        );
      });

      test("a mixed chain keeps the v0.25 bundlerKey", () => {
        const leg = countingBundler({ content: "x" });
        expect(mixed(leg).bundlerKey).toBe(
          BundlerKey.of("chain", "docker::abc", "").toString(),
        );
      });

      test("the same assets across two stacks run once", () => {
        const app = newApp();
        const bundlers = Array.from({ length: 4 }, () => keyed());
        const assets = [
          ...outputAssets(
            new TerraformStack(app, "a"),
            bundlers.slice(0, 2),
            () => ({}),
            "x",
          ),
          ...outputAssets(
            new TerraformStack(app, "b"),
            bundlers.slice(2),
            () => ({}),
            "y",
          ),
        ];
        app.synth();

        expect(totalRuns(bundlers)).toBe(1);
        expectAllIdentical(assets);
        expect(leftover(...bundlers)).toEqual([]);
      });

      type Row = [
        string,
        // Per asset: bundler options and asset config.
        [
          CountingBundlerOptions,
          (ctx: { otherSrc: string }) => Partial<TerraformAssetConfig>,
        ][],
        // Bundler runs per asset.
        number[],
      ];
      const noCacheKey = { ignores: () => false } as any as IIgnoreStrategy;
      const emptyExclude = {
        cacheKey: "exclude:[]",
        ignores: () => false,
      } as any as IIgnoreStrategy;
      const rows: Row[] = [
        [
          "a different source builds separately",
          [
            [{ bundlerKey: "k" }, dirType],
            [
              { bundlerKey: "k" },
              ({ otherSrc }) => ({ ...dirType(), path: otherSrc }),
            ],
          ],
          [1, 1],
        ],
        [
          "a different bundlerKey builds separately",
          [
            [{ bundlerKey: "k" }, dirType],
            [{ bundlerKey: "other" }, dirType],
          ],
          [1, 1],
        ],
        [
          "empty vs non-empty exclude builds separately",
          [
            [{ bundlerKey: "k" }, dirType],
            [{ bundlerKey: "k" }, () => ({ ...dirType(), exclude: ["a.txt"] })],
          ],
          [1, 1],
        ],
        [
          "two different non-empty excludes build separately",
          [
            [{ bundlerKey: "k" }, () => ({ ...dirType(), exclude: ["a.txt"] })],
            [{ bundlerKey: "k" }, () => ({ ...dirType(), exclude: ["b.txt"] })],
          ],
          [1, 1],
        ],
        [
          "the same non-empty exclude shares the build",
          [
            [{ bundlerKey: "k" }, () => ({ ...dirType(), exclude: ["a.txt"] })],
            [{ bundlerKey: "k" }, () => ({ ...dirType(), exclude: ["a.txt"] })],
          ],
          [1, 0],
        ],
        [
          "same-name FILE outputs DO share, a different file name does not",
          [
            [
              { bundlerKey: "f", outputFileName: "a.zip" },
              () => ({ type: AssetType.FILE }),
            ],
            [
              { bundlerKey: "f", outputFileName: "a.zip" },
              () => ({ type: AssetType.FILE }),
            ],
            [
              { bundlerKey: "f", outputFileName: "b.zip" },
              () => ({ type: AssetType.FILE }),
            ],
          ],
          [1, 0, 1],
        ],
        [
          "a different asset type builds separately",
          [
            [{ bundlerKey: "k" }, () => ({ type: AssetType.ARCHIVE })],
            [{ bundlerKey: "k" }, dirType],
          ],
          [1, 1],
        ],
        [
          "a file-producing and a directory-producing bundler under one key build separately",
          [
            [
              { bundlerKey: "k", outputFileName: "a.zip" },
              () => ({ type: AssetType.FILE }),
            ],
            [{ bundlerKey: "k" }, dirType],
          ],
          [1, 1],
        ],
        [
          "a different extraHash builds separately",
          [
            [{ bundlerKey: "k" }, () => ({ ...dirType(), extraHash: "e0" })],
            [{ bundlerKey: "k" }, () => ({ ...dirType(), extraHash: "e1" })],
          ],
          [1, 1],
        ],
        [
          "the same extraHash shares the build",
          [
            [{ bundlerKey: "k" }, () => ({ ...dirType(), extraHash: "e" })],
            [{ bundlerKey: "k" }, () => ({ ...dirType(), extraHash: "e" })],
          ],
          [1, 0],
        ],
        [
          "an ignore strategy with a different cacheKey builds separately",
          [
            [{ bundlerKey: "k" }, dirType],
            [
              { bundlerKey: "k" },
              () => ({ ...dirType(), ignoreStrategy: emptyExclude }),
            ],
          ],
          [1, 1],
        ],
        [
          "an ignore strategy without a cacheKey never shares",
          [
            [
              { bundlerKey: "k" },
              () => ({ ...dirType(), ignoreStrategy: noCacheKey }),
            ],
            [
              { bundlerKey: "k" },
              () => ({ ...dirType(), ignoreStrategy: noCacheKey }),
            ],
          ],
          [1, 1],
        ],
      ];

      test.each(rows)("%s", (_name, assetSpecs, expectedRuns) => {
        const otherSrc = tempDir();
        fs.writeFileSync(path.join(otherSrc, "b.txt"), "other");
        try {
          const app = newApp();
          const bundlers = assetSpecs.map(([o]) => countingBundler(o));
          outputAssets(new TerraformStack(app, "s"), bundlers, (i) =>
            assetSpecs[i][1]({ otherSrc }),
          );
          app.synth();

          expect(bundlers.map((b) => b.runs)).toEqual(expectedRuns);
          expect(leftover(...bundlers)).toEqual([]);
        } finally {
          fs.rmSync(otherSrc, { recursive: true, force: true });
        }
      });

      test("different extraHash gives different final hashes and each asset stages its own build", () => {
        const app = newApp();
        const bundlers = [keyed("one"), keyed("two")];
        const assets = outputAssets(
          new TerraformStack(app, "s"),
          bundlers,
          (i) => ({ ...dirType(), extraHash: `e${i}` }),
        );
        app.synth();

        expect(assets[1].assetHash).not.toBe(assets[0].assetHash);
        expect(read(assets[0])).toBe("one");
        expect(read(assets[1])).toBe("two");
      });

      test("separate Apps with the same key each build", () => {
        const bundlers = [keyed(), keyed()];
        const outdirs = bundlers.map(() => tempDir());
        try {
          // Both Apps exist before either synthesizes, so only per-App
          // scoping keeps their builds apart.
          const apps = outdirs.map((dir, i) => {
            const app = Testing.app({
              outdir: dir,
              enableFutureFlags: false,
              context: { [CANONICAL_ASSET_HASHES]: true },
            });
            outputAssets(new TerraformStack(app, "s"), [bundlers[i]]);
            return app;
          });
          apps.forEach((app) => app.synth());

          expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
          expect(leftover(...bundlers)).toEqual([]);
        } finally {
          outdirs.forEach((dir) =>
            fs.rmSync(dir, { recursive: true, force: true }),
          );
        }
      });

      test("a copy hit on one sharer leaves the build usable by a sharer still pending", () => {
        const app = newApp();
        const plain = new TerraformStack(app, "a");
        const salted = new TerraformStack(app, "salted");
        salted.node.setContext("cdktn:assetHashSalt", "salt");
        const bundlers = [keyed(), keyed(), keyed()];
        // The plain stack synthesizes first (construction order): its second
        // asset copies the first's artifact (a copy hit) while the salted
        // asset, with another hash, is still waiting on the same build.
        const [first, second] = outputAssets(
          plain,
          bundlers.slice(0, 2),
          dirType,
        );
        const [pending] = outputAssets(salted, bundlers.slice(2), dirType, "p");
        app.synth();

        expect(totalRuns(bundlers)).toBe(1);
        expect(read(first)).toBe("built");
        expect(read(second)).toBe("built");
        expect(read(pending)).toBe("built");
        expect(pending.assetHash).not.toBe(first.assetHash);
        expect(leftover(...bundlers)).toEqual([]);
      });

      test("a stack-level canonicalAssetHashes override builds separately and hashes like a solo asset", () => {
        const dir = () => ({ type: AssetType.DIRECTORY });
        const solo = (canonical: boolean) => {
          const app = newApp(canonical);
          const b = keyed();
          const [asset] = outputAssets(new TerraformStack(app, "s"), [b], dir);
          app.synth();
          return asset.assetHash;
        };
        const legacyAlone = solo(false);
        const canonicalAlone = solo(true);

        const app = newApp(true);
        const canon = new TerraformStack(app, "canon");
        const legacy = new TerraformStack(app, "legacy");
        legacy.node.setContext(CANONICAL_ASSET_HASHES, false);
        const bundlers = [keyed(), keyed()];
        const [a] = outputAssets(canon, bundlers.slice(0, 1), dir);
        const [b] = outputAssets(legacy, bundlers.slice(1), dir);
        app.synth();

        expect(bundlers.map((x) => x.runs)).toEqual([1, 1]);
        expect(b.assetHash).toBe(legacyAlone);
        expect(a.assetHash).toBe(canonicalAlone);
        expect(a.assetHash).not.toBe(b.assetHash);
      });

      test("a failed keyed build is not cached: the next matching asset builds and synth succeeds", () => {
        const app = newApp();
        const failing = countingBundler({
          bundlerKey: "k",
          failOnFirstRun: true,
        });
        const stack = new TerraformStack(app, "s");
        expect(() => outputAssets(stack, [failing])).toThrow("bundler boom");
        const retry = keyed();
        const [asset] = outputAssets(stack, [retry], dirType, "retry");
        app.synth();

        expect(failing.runs).toBe(1);
        expect(retry.runs).toBe(1);
        expect(read(asset)).toBe("built");
        expect(leftover(failing, retry)).toEqual([]);
      });

      test("a stack-level salt shares the build but changes the hash", () => {
        const app = newApp();
        const salted = new TerraformStack(app, "salted");
        salted.node.setContext("cdktn:assetHashSalt", "salt");
        const plain = new TerraformStack(app, "plain");
        const bundlers = [keyed(), keyed()];
        const dir = () => ({ type: AssetType.DIRECTORY });
        const [a] = outputAssets(plain, bundlers.slice(0, 1), dir);
        const [b] = outputAssets(salted, bundlers.slice(1), dir);
        app.synth();

        expect(totalRuns(bundlers)).toBe(1);
        expect(b.assetHash).not.toBe(a.assetHash);
        expect(read(b)).toBe("built");
      });

      test.each([["skipped"], ["selected"]])(
        "an excluded stack's sharer does not stop the selected stack staging (%s stack created first)",
        (first) => {
          const app = Testing.app({
            outdir,
            context: {
              "cdktn:bundlingStacks": ["selected"],
              [CANONICAL_ASSET_HASHES]: true,
            },
          });
          const bundlers = [keyed(), keyed()];
          const stacks: Record<string, TerraformStack> = {};
          const created: Record<string, TerraformAsset> = {};
          const order =
            first === "skipped"
              ? ["skipped", "selected"]
              : ["selected", "skipped"];
          for (const [i, name] of order.entries()) {
            stacks[name] = new TerraformStack(app, name);
            [created[name]] = outputAssets(
              stacks[name],
              [bundlers[i]],
              dirType,
            );
          }
          app.synth();

          try {
            expect(totalRuns(bundlers)).toBe(1);
            expect(fs.existsSync(staged(created.skipped))).toBe(false);
            expect(read(created.selected)).toBe("built");
          } finally {
            // The excluded stack's build is only reclaimed by the process exit
            // sweep, which never fires under jest.
            for (const d of leftover(...bundlers)) {
              fs.rmSync(d, { recursive: true, force: true });
            }
          }
        },
      );
    });

    // The legacy hash covers file contents only, so outputs that differ just
    // in file names hash alike and must still each stage their own names.
    const variants = [
      ["different file names", ["same", "same"], ["one.txt", "two.txt"]],
      ["different contents", ["one", "two"], ["index.txt", "index.txt"]],
    ] as const;
    test.each(
      [true, false].flatMap((canonical) =>
        [AssetType.ARCHIVE, AssetType.DIRECTORY].flatMap((type) =>
          variants.map(
            ([label, contents, names]) =>
              [
                canonical,
                AssetType[type],
                label,
                type,
                contents,
                names,
              ] as const,
          ),
        ),
      ),
    )(
      "canonical=%s %s OUTPUT assets with %s keep their own output",
      (canonical, _t, label, type, contents, names) => {
        const app = newApp(canonical);
        const stack = new TerraformStack(app, "s");
        const bundlers = [0, 1].map((i) =>
          countingBundler({ content: contents[i], entryName: names[i] }),
        );
        const assets = addAssets(stack, 2, (i) => ({
          type,
          bundler: bundlers[i],
          assetHashType: AssetHashType.OUTPUT,
        }));
        app.synth();

        expect(bundlers.map((b) => b.runs)).toEqual([1, 1]);
        const legacyNameOnly = !canonical && label === "different file names";
        expect(assets[0].assetHash === assets[1].assetHash).toBe(
          legacyNameOnly,
        );
        for (const [i, asset] of assets.entries()) {
          if (type === AssetType.DIRECTORY) {
            expect(listing(asset)).toEqual([names[i]]);
            expect(read(asset, names[i])).toBe(contents[i]);
          } else {
            // Zip entry names are stored uncompressed.
            expect(bytes(asset).includes(names[i])).toBe(true);
            expect(bytes(asset).includes(names[1 - i])).toBe(
              names[0] === names[1],
            );
          }
        }
      },
    );
  });

  describe("across synths", () => {
    const hashFolderOf = (asset: TerraformAsset) => path.dirname(staged(asset));
    const synthFirst = (
      bundler: ReturnType<typeof countingBundler>,
      type = AssetType.ARCHIVE,
    ) => {
      const app = newApp();
      addAssets(new TerraformStack(app, "s"), 1, () => ({ bundler, type }));
      app.synth();
    };

    test("a new keyed asset copies an artifact an earlier synth staged, with its packaging file", () => {
      const first = keyed();
      synthFirst(first);
      expect(first.runs).toBe(1);

      const second = [keyed(), keyed()];
      const app = newApp();
      const assets = addAssets(new TerraformStack(app, "s"), 2, (i) => ({
        bundler: second[i],
      }));
      app.synth();

      // asset0 reuses its own folder; only asset1 goes through the registry.
      expect(second.map((b) => b.runs)).toEqual([0, 0]);
      expectAllIdentical(assets);
      expect(fs.existsSync(`${hashFolderOf(assets[1])}.json`)).toBe(true);
    });

    test("an asset reusing its own stale folder stays its own: a new matching asset rebuilds", () => {
      const bundler = countingBundler({ content: "v1" });
      synthFirst(bundler, AssetType.DIRECTORY);
      bundler.content = "v2";
      bundler.runs = 0;

      const app = newApp();
      const [reused, fresh] = addAssets(
        new TerraformStack(app, "s"),
        2,
        () => ({ bundler, type: AssetType.DIRECTORY }),
      );
      app.synth();

      // A keyless bundler's output cannot be trusted across synths, so the
      // first asset keeps v1 (documented reuse) and is not offered to others.
      expect(read(reused)).toBe("v1");
      expect(read(fresh)).toBe("v2");
      expect(bundler.runs).toBe(1);
    });
  });

  describe("stacks and failures", () => {
    test("a stack skipped by cdktn:bundlingStacks neither builds nor donates", () => {
      const app = Testing.app({
        outdir,
        context: { "cdktn:bundlingStacks": ["selected"] },
      });
      const skippedBundler = keyed();
      const selectedBundler = keyed();
      const [skipped] = addAssets(
        new TerraformStack(app, "skipped"),
        1,
        () => ({
          bundler: skippedBundler,
        }),
      );
      const [selected] = addAssets(
        new TerraformStack(app, "selected"),
        1,
        () => ({ bundler: selectedBundler }),
      );
      app.synth();

      expect(skippedBundler.runs).toBe(0);
      expect(fs.existsSync(staged(skipped))).toBe(false);
      expect(selectedBundler.runs).toBe(1);
      expect(fs.existsSync(staged(selected))).toBe(true);
    });

    test("a failed build is not offered to later assets or synths", () => {
      const failing = countingBundler({
        bundlerKey: "k",
        failOnFirstRun: true,
      });
      const app = newApp();
      addAssets(new TerraformStack(app, "s"), 2, () => ({ bundler: failing }));
      expect(() => app.synth()).toThrow("bundler boom");

      const retry = keyed();
      const retryApp = newApp();
      const assets = addAssets(new TerraformStack(retryApp, "s"), 2, (i) => ({
        bundler: i === 0 ? retry : keyed(),
      }));
      retryApp.synth();

      expect(retry.runs).toBe(1);
      expectAllIdentical(assets);
    });

    test("synthesizing one App twice fails with the already-staged error", () => {
      const app = newApp();
      addAssets(new TerraformStack(app, "s"), 3, () => ({}));
      app.synth();

      expect(() => app.synth()).toThrow(/was already staged/);
    });

    (process.platform === "win32" ? test.skip : test)(
      "a copied directory keeps a symlink",
      () => {
        fs.symlinkSync("a.txt", path.join(srcDir, "link"));
        const app = newApp();
        const assets = addAssets(new TerraformStack(app, "s"), 2, () => ({
          type: AssetType.DIRECTORY,
        }));
        app.synth();

        for (const asset of assets) {
          const link = path.join(staged(asset), "link");
          expect(fs.lstatSync(link).isSymbolicLink()).toBe(true);
          expect(fs.readlinkSync(link)).toBe("a.txt");
        }
      },
    );
  });

  describe("archives are deterministic", () => {
    test("independent builds of one source produce identical zip bytes", () => {
      const zips = [0, 1].map(() => {
        const dir = tempDir();
        const app = Testing.app({ outdir: dir });
        const [asset] = addAssets(new TerraformStack(app, "s"), 1, () => ({}));
        app.synth();
        const out = fs.readFileSync(path.join(dir, "stacks", "s", asset.path));
        fs.rmSync(dir, { recursive: true, force: true });
        return out;
      });
      expect(zips[1].equals(zips[0])).toBe(true);
    });
  });

  // Correctness guards for the copy path. That the dist is packed once is not
  // observable without coupling to internals.
  describe("prebuilt output staged without a bundler", () => {
    test.each([
      ["SOURCE hash", {}],
      ["CUSTOM hash from a task runner", { assetHash: "task-runner-hash" }],
    ])(
      "several assets on one dist directory all stage it intact (%s)",
      (_, extra) => {
        const app = newApp();
        const stack = new TerraformStack(app, "s");
        const assets = addAssets(stack, 4, () => extra);
        app.synth();

        expect(new Set(assets.map((a) => a.assetHash)).size).toBe(1);
        expectAllIdentical(assets);
      },
    );
  });
});

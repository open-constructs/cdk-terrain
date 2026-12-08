// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import { version } from "../package.json";
import { hostedStackIdCollision, hostedSynthesisUnhostedStack } from "./errors";
import { Manifest } from "./manifest";
import { ISynthesisSession } from "./synthesize";
import { prepareStacks } from "./synthesize/synthesizer";
import { TerraformStack } from "./terraform-stack";

/**
 * Options for `HostedSynthesis.synth`.
 *
 * @experimental
 */
export interface HostedSynthesisOptions {
  /**
   * The directory to synthesize into. Created when missing. Each stack is
   * written to `<outdir>/stacks/<stack id>/`, next to `<outdir>/manifest.json`.
   */
  readonly outdir: string;

  /**
   * Whether to skip all validations during synthesis.
   *
   * @default false
   */
  readonly skipValidation?: boolean;
}

/**
 * Synthesizes `TerraformStack`s that live in a construct tree not owned by a
 * cdktn `App`, see `TerraformStack.attachToHost`.
 *
 * Exists for embedding a TerraformStack in other CDK construct trees, such as
 * an aws-cdk App: the foreign tree calls it from its own synthesis step.
 *
 * @experimental
 */
export class HostedSynthesis {
  /**
   * Synthesizes the stacks into `options.outdir` and writes the manifest,
   * without a cdktn `App`.
   *
   * Renders HCL instead of JSON when `SYNTH_HCL_OUTPUT` is set while the
   * stacks are created, as for an `App`.
   *
   * Runs the same steps as `App.synth` for its stacks: aspects for every
   * stack, then the preparing resolve of every stack until none gains
   * elements, then validation and rendering of each stack. App-level
   * validation does not exist here, and the foreign tree is responsible for
   * its own.
   *
   * @param stacks the stacks to synthesize together, each with a unique id
   * @param options where and how to synthesize
   * @returns the manifest that was written to `options.outdir`
   */
  public static synth(
    stacks: TerraformStack[],
    options: HostedSynthesisOptions,
  ): Manifest {
    const unique = Array.from(new Set(stacks));
    for (const stack of unique) {
      if (!stack._isHosted) {
        throw hostedSynthesisUnhostedStack(stack.node.path);
      }
    }
    const byId = new Map<string, TerraformStack[]>();
    for (const stack of unique) {
      byId.set(stack.node.id, [...(byId.get(stack.node.id) ?? []), stack]);
    }
    for (const [id, sameId] of byId) {
      if (sameId.length > 1) {
        throw hostedStackIdCollision(
          id,
          sameId.map((s) => s.node.path),
        );
      }
    }

    fs.mkdirSync(options.outdir, { recursive: true });
    // Stacks pick HCL output from the environment when they are created, so
    // the manifest has to name the same file.
    const hclOutput =
      process.env.SYNTH_HCL_OUTPUT === "true" ||
      process.env.SYNTH_HCL_OUTPUT === "1";
    const manifest = new Manifest(version, options.outdir, hclOutput);
    const session: ISynthesisSession = {
      outdir: options.outdir,
      skipValidation: options.skipValidation ?? false,
      manifest,
      stacksPrepared: true,
    };

    prepareStacks(
      unique,
      unique.length === 1 ? unique[0].node.path : "hosted stacks",
    );
    unique.forEach((stack) => stack.synthesizer.synthesize(session));

    manifest.writeToFile();
    return manifest;
  }
}

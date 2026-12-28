// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import yargs from "yargs";

import { readPackageJson, requireHandlers } from "./helper/utilities";
import { Errors, INIT_TARGETS, logger } from "@cdktn/commons";
import { BaseCommand } from "./helper/base-command";

const pkg = readPackageJson();

// yargs only renders `deprecated` in help, so the notice is printed here. The
// canonical option carries no yargs default so that an explicit value can be
// told apart from the fallback.
function applyDeprecatedCdktfVersion(argv: Record<string, any>) {
  if (argv["cdktf-version"] !== undefined) {
    logger.warn(
      "WARNING: --cdktf-version is deprecated and will be removed in a future release. Use --cdktn-version instead.",
    );
  }
  const version = argv["cdktn-version"] ?? argv["cdktf-version"] ?? pkg.version;
  argv["cdktn-version"] = version;
  argv.cdktnVersion = version;
}

function applyDeprecatedLocal(argv: Record<string, any>) {
  if (argv.local !== undefined) {
    logger.info("ℹ --local is now the default and can be omitted.");
  }
}

// A middleware and not `coerce`: yargs rethrows errors from `coerce` as its own
// YError, which would report this usage error as a crash.
function rejectInvalidTfeHostname(argv: Record<string, any>) {
  const hostname = argv["tfe-hostname"];
  if (hostname === undefined) {
    return;
  }
  // a repeated option is parsed to an array
  if (typeof hostname !== "string" || hostname.trim() === "") {
    // the command handler never runs, so it can not set the scope itself
    Errors.setScope("init");
    throw Errors.Usage(
      "--tfe-hostname (or CDKTF_TFE_HOSTNAME) requires a single, non-empty hostname.",
    );
  }
}

class Command extends BaseCommand {
  public readonly command = "init";
  public readonly describe = "Create a new cdktn project from a template.";
  public readonly builder = (args: yargs.Argv) =>
    args
      .showHelpOnFail(true)
      .option("template", {
        type: "string",
        desc: `The template to be used to create a new project. Either URL to zip file or one of the built-in templates.`,
      })
      .option("project-name", {
        type: "string",
        desc: "The name of the project.",
      })
      .option("project-description", {
        type: "string",
        desc: "The description of the project.",
      })
      .option("dist", {
        type: "string",
        desc: 'Install dependencies from a "dist" directory (for development)',
      })
      .option("target", {
        type: "string",
        choices: INIT_TARGETS,
        desc: "The CLI that will run the project, written to targetVersions in cdktf.json. Asked for when run interactively; otherwise the template's targetVersions are kept.",
      })
      .option("local", {
        type: "boolean",
        desc: "Use local state storage for generated Terraform (the default).",
        deprecated:
          "Local state is now the default; --local can be omitted and will be removed in a future release.",
      })
      .option("cloud", {
        type: "boolean",
        desc: "Use Terraform Cloud (app.terraform.io) remote state storage.",
      })
      .option("cdktn-version", {
        type: "string",
        desc: "The cdktn version to use while creating a new project.",
        defaultDescription: pkg.version,
      })
      .option("cdktf-version", {
        type: "string",
        desc: "Deprecated alias of --cdktn-version.",
        deprecated:
          "Use --cdktn-version instead; --cdktf-version will be removed in a future release.",
      })
      .middleware(applyDeprecatedCdktfVersion)
      .middleware(applyDeprecatedLocal)
      .middleware(rejectInvalidTfeHostname)
      .conflicts("local", ["cloud", "tfe-hostname"])
      .conflicts("cloud", ["tfe-hostname"])
      .option("from-terraform-project", {
        type: "string",
        desc: "Use a terraform project as the basis, CDK constructs will be generated based on the .tf files in the path",
      })
      .option("enable-crash-reporting", {
        type: "boolean",
        desc: "Enable crash reporting for the CLI, refer to https://cdktn.io/docs/telemetry#crash-reporting for more details",
      })
      .option("enable-usage-telemetry", {
        type: "boolean",
        desc: "Enable anonymous usage telemetry for the CLI (never your code, paths or resource names), refer to https://cdktn.io/docs/telemetry for more details",
      })
      .option("providers", {
        describe: "Providers to add to your project",
        type: "array",
        default: [],
      })
      .option("providers-force-local", {
        type: "boolean",
        desc: "Force local installation of provider specified in init",
      })
      .option("tfe-hostname", {
        type: "string",
        desc: "The hostname of the Terraform Enterprise instance to use for remote state storage",
      });

  public async handleCommand(argv: any) {
    Errors.setScope("init");
    // deferred require to keep cdktn-cli main entrypoint small (e.g. for fast shell completions)
    const api = requireHandlers();
    await api.init(argv);
  }
}

export default new Command();

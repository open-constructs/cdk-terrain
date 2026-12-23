// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs-extra";
import * as chalk from "chalk";
import { input, confirm, select, checkbox } from "@inquirer/prompts";
import extract from "extract-zip";
import { TerraformLogin } from "./terraform-login";

import * as os from "os";
import * as path from "path";

import * as terraformCloudClient from "./terraform-cloud-client";

import {
  init,
  Project,
  CdktfConfig,
  getAllPrebuiltProviders,
  initializErrorReporting,
} from "@cdktn/cli-core";
import {
  convertProject,
  getTerraformConfigFromDir,
  parseProviderRequirements,
} from "@cdktn/hcl2cdk";
import { isLocalModule } from "@cdktn/provider-generator";
import { ExecSyncOptions, execSync } from "child_process";
import { randomUUID } from "node:crypto";
import { readSchema } from "@cdktn/provider-schema";
import {
  LANGUAGES,
  TerraformProviderConstraint,
  downloadFile,
  HttpError,
  logFileName,
  logger,
  Errors,
  ConstructsMakerProviderTarget,
  detectNodePackageManager,
  nodePackageManagerCommand,
  InitTarget,
  initTargetVersions,
  selectTerraformBinary,
} from "@cdktn/commons";
import { templates, templatesDir } from "@cdktn/cli-core";
import ciDetect from "@npmcli/ci-detect";
import { isInteractiveTerminal } from "./check-environment";
import { getTerraformVersion } from "./terraform-check";
import * as semver from "semver";
import {
  askForCrashReportingConsent,
  askForUsageTelemetryConsent,
} from "./error-reporting";

const chalkColour = new chalk.Instance();

const isReadme = (file: string) => file.toLowerCase() === "readme.md";

// Matches the `typescript` template and its package-manager variants (e.g. `typescript-pnpm`).
const isTypescriptTemplate = (name: string) =>
  name === "typescript" || name.startsWith("typescript-");

// A remote template's name is derived from the user-supplied URL, so only
// built-in names are sent.
export function templateTelemetryName(name: string): string {
  return templates.includes(name) ? name : "remote";
}

export function checkForEmptyDirectory(dir: string) {
  if (
    fs
      .readdirSync(dir)
      .filter((f) => !f.startsWith(".") && f !== logFileName && !isReadme(f))
      .length > 0
  ) {
    console.error(
      chalkColour`{redBright ERROR: Cannot initialize a project in a non-empty directory}`,
    );
    process.exit(1);
  }
}
const tfcHostname = "app.terraform.io";
const localStateWarning =
  "⚠ Using local state (terraform.<stack>.tfstate). Not recommended for teams — see https://cdktn.io/docs/concepts/remote-backends to switch to S3 / GCS / AzureRM / HCP / a TACO.";
type GatheredInfo = {
  projectInfo: Project;
  useTerraformCloud: boolean | undefined;
};
export type RunInitOptions = {
  local?: boolean;
  cloud?: boolean;
  template?: string;
  projectName?: string;
  projectDescription?: string;
  cdktnVersion?: string;
  dist?: string;
  providers?: string[];
  providersForceLocal?: boolean;
  destination?: string;
  fromTerraformProject?: string;
  enableCrashReporting?: boolean;
  enableUsageTelemetry?: boolean;
  tfeHostname?: string;
  silent?: boolean;
  nonInteractive?: boolean;
  target?: InitTarget;
};

type BackendFlags = Pick<RunInitOptions, "local" | "cloud" | "tfeHostname">;

function requestsRemoteBackend(
  argv: Pick<RunInitOptions, "cloud" | "tfeHostname">,
): boolean {
  return Boolean(argv.cloud) || argv.tfeHostname !== undefined;
}

export function assertValidBackendFlags(argv: BackendFlags): void {
  if (argv.tfeHostname !== undefined && argv.tfeHostname.trim() === "") {
    throw Errors.Usage("--tfe-hostname requires a non-empty hostname.");
  }
  if (argv.cloud && argv.tfeHostname !== undefined) {
    throw Errors.Usage(
      "--cloud and --tfe-hostname are mutually exclusive. Use --cloud for app.terraform.io or --tfe-hostname <host> for a self-hosted Terraform Enterprise or Scalr instance.",
    );
  }
  if (!argv.local || !requestsRemoteBackend(argv)) {
    return;
  }
  const remoteFlags = [
    argv.cloud ? "--cloud" : undefined,
    argv.tfeHostname !== undefined ? "--tfe-hostname" : undefined,
  ].filter(Boolean);
  throw Errors.Usage(
    `--local is mutually exclusive with ${remoteFlags.join(
      " and ",
    )}. Local state is now the default, so omit --local, or use a remote backend flag instead.`,
  );
}

function canPrompt(argv: Pick<RunInitOptions, "nonInteractive">): boolean {
  return !ciDetect() && !argv.nonInteractive && isInteractiveTerminal();
}

export async function runInit(argv: RunInitOptions) {
  assertValidBackendFlags(argv);
  const telemetryData: Record<string, unknown> = {};
  const destination = argv.destination || ".";
  const interactive = canPrompt(argv);
  const useRemoteBackend = requestsRemoteBackend(argv);
  const terraformRemoteHostname = argv.tfeHostname ?? tfcHostname;
  let token = "";
  if (useRemoteBackend) {
    // We only ask the user to login to Terraform Cloud (or Terraform
    // Enterprise) when they opt into a remote backend. Local state is the
    // default and needs no credentials.
    const terraformLogin = new TerraformLogin(terraformRemoteHostname);
    token = await terraformLogin.askToLogin(argv.nonInteractive ?? false);
  }
  const isRemote = token !== "";
  if (!isRemote && !argv.silent) {
    logger.warn(localStateWarning);
  }

  // Check if template was specified by the user
  let template = "";
  if (argv.template) {
    template = argv.template;
  }

  const tfVersion = await getTerraformVersion();
  if (tfVersion && semver.lt(tfVersion, "1.1.0") && isRemote) {
    throw Errors.Usage(
      `Terraform version ${tfVersion} is not supported for remote configuration. We use the CloudBackend to configure the connection to Terraform Cloud, which is only supported in Terraform 1.1 and higher. Please upgrade to version 1.1.0 or higher or use local state by omitting --cloud and --tfe-hostname (afterwards you can use the RemoteBackend to work with Terraform Cloud without upgrading your Terraform version).`,
    );
  }

  // Gather information about the template and the project
  const templateInfo = await getTemplate(
    template,
    argv.nonInteractive ?? false,
  );
  telemetryData.template = templateTelemetryName(templateInfo.Name);

  if (!argv.projectName && argv.nonInteractive) {
    throw Errors.Usage(
      "You are trying to initialize a project without specifying a project name in non-interactive mode. This can also happen when running cdktn convert against a project not using Typescript, since we need to create a temporary cdktn project for an accurate translation. If this happens using convert, please report it as a bug. Please specify a project name using the --project-name option.",
    );
  }
  if (!argv.projectDescription && argv.nonInteractive) {
    throw Errors.Usage(
      "You are trying to initialize a project without specifying a project description in non-interactive mode. This can also happen when running cdktn convert against a project not using Typescript, since we need to create a temporary cdktn project for an accurate translation. If this happens using convert, please report it as a bug. Please specify a project name using the --project-description option.",
    );
  }

  const { projectInfo, useTerraformCloud } = await gatherInfo(
    token,
    terraformRemoteHostname,
    argv.projectName,
    argv.projectDescription,
  );
  const projectId = randomUUID();

  let fromTerraformProject = argv.fromTerraformProject || undefined;
  if (!fromTerraformProject) {
    if (isTypescriptTemplate(templateInfo.Name)) {
      fromTerraformProject = await getTerraformProject(
        argv.nonInteractive ?? false,
      );
    }
  } else if (fromTerraformProject === "no") {
    fromTerraformProject = undefined;
  }

  if (useTerraformCloud) {
    if (!("OrganizationName" in projectInfo)) {
      throw new Error(`Missing organization name in project info`);
    }

    if (!("WorkspaceName" in projectInfo)) {
      throw new Error(`Missing workspace name in project info`);
    }

    // Set up a Terraform Cloud workspace if the user opted-in
    if (isRemote) {
      telemetryData.isRemote = Boolean(token);
      console.log(
        chalkColour`\n{whiteBright Setting up a Cloud Backend for your project.}`,
      );
    }
  }

  const sendCrashReports =
    argv.enableCrashReporting ??
    (interactive ? await askForCrashReportingConsent() : false);
  const sendUsageTelemetry =
    argv.enableUsageTelemetry ??
    (interactive ? await askForUsageTelemetryConsent() : true);
  const providers =
    argv.providers?.length || argv.nonInteractive
      ? argv.providers
      : await askForProviders();

  let convertResult, importPath;
  if (fromTerraformProject) {
    if (!isTypescriptTemplate(templateInfo.Name)) {
      console.error(
        `The --from-terraform-project flag is only supported with the typescript templates. The command will continue and ignore the flag.`,
      );
    }

    importPath = path.resolve(process.cwd(), fromTerraformProject);

    const combinedTfFile = getTerraformConfigFromDir(importPath);

    const providerRequirements =
      await parseProviderRequirements(combinedTfFile);

    // Get all the provider schemas
    const { providerSchema } = await readSchema(
      Object.entries(providerRequirements).map(([name, version]) =>
        ConstructsMakerProviderTarget.from(
          new TerraformProviderConstraint(`${name}@${version}`),
          LANGUAGES[0],
        ),
      ),
    );

    try {
      convertResult = await convertProject(combinedTfFile, {
        language: "typescript",
        providerSchema: providerSchema ?? {},
      });
    } catch (err: any) {
      throw Errors.Internal((err as Error).toString(), err, {
        fromTerraformProject: true,
      });
    }
  }

  const needsGet = await init({
    cdktnVersion: argv.cdktnVersion,
    destination,
    dist: argv.dist,
    projectId,
    projectInfo,
    templatePath: templateInfo.Path,
    sendCrashReports: sendCrashReports,
    sendUsageTelemetry: sendUsageTelemetry,
    providers,
    providersForceLocal: argv.providersForceLocal,
    silent: argv.silent,
    target: argv.target,
  });

  if (convertResult && importPath) {
    const { code, cdktfJson } = convertResult;

    const mainTs = fs.readFileSync(
      path.resolve(destination, "main.ts"),
      "utf8",
    );
    fs.writeFileSync(
      path.resolve(destination, "main.ts"),
      code(mainTs),
      "utf8",
    );

    const renderedCdktfJson = cdktfJson(
      JSON.parse(
        fs.readFileSync(path.resolve(destination, "cdktf.json"), "utf-8"),
      ),
    );
    fs.writeFileSync(
      path.resolve(destination, "cdktf.json"),
      JSON.stringify(renderedCdktfJson, null, 2),
      "utf8",
    );

    const { terraformModules, terraformProviders } = renderedCdktfJson;

    if (terraformModules.length > 0) {
      copyLocalModules(terraformModules, importPath, destination);
    }

    if (terraformModules.length + terraformProviders.length > 0) {
      const runGetOptions: ExecSyncOptions = {
        cwd: destination,
      };
      if (argv.silent) {
        runGetOptions.stdio = "ignore";
      }
      const command = nodePackageManagerCommand(
        detectNodePackageManager(destination),
      );
      execSync(`${command} run get`, runGetOptions);
    }
  }

  if (templateInfo.cleanupTemporaryFiles) {
    await templateInfo.cleanupTemporaryFiles();
  }

  const cdktfConfig = CdktfConfig.read(destination);

  if (providers?.length) {
    telemetryData.addedProviders = providers;
  }

  // Initialized against the new project so the init metric honours the consent
  // persisted there.
  await initializErrorReporting(
    undefined,
    undefined,
    path.resolve(destination),
  );

  return {
    needsGet,
    codeMakerOutput: cdktfConfig.codeMakerOutput,
    language: cdktfConfig.language,
    telemetry: { ...telemetryData, language: cdktfConfig.language },
  };
}

/**
 * The CLI the new project targets, asked for when interactive, and selects
 * its binary for the rest of init.
 */
export async function chooseInitTarget(
  argv: Pick<RunInitOptions, "target" | "nonInteractive">,
): Promise<InitTarget | undefined> {
  const target =
    argv.target ?? (canPrompt(argv) ? await askForTarget() : undefined);
  if (target) {
    selectTerraformBinary(initTargetVersions(target));
  }
  return target;
}

async function askForTarget(): Promise<InitTarget> {
  return select<InitTarget>({
    message: "Which CLI will run this project?",
    choices: [
      { name: "Terraform", value: "terraform" },
      { name: "OpenTofu", value: "opentofu" },
      { name: "Both", value: "both" },
    ],
    default: "both",
  });
}

async function askForProviders(): Promise<string[] | undefined> {
  if (!isInteractiveTerminal()) {
    return Promise.resolve(undefined);
  }
  const prebuiltProviders = await getAllPrebuiltProviders();
  const options = Object.keys(prebuiltProviders);
  console.log(
    chalkColour`{yellow Note: You can always add providers using 'cdktn provider add' later on}`,
  );

  const selection = await checkbox({
    message: "What providers do you want to use?",
    choices: options.map((value) => ({ name: value, value })),
  });

  return Object.entries(prebuiltProviders)
    .filter((provider) => selection.includes(provider[0]))
    .map((provider) => provider[1].split("@")[0]);
}

function copyLocalModules(
  modules: any[],
  sourcePath: string,
  destination: string,
) {
  modules
    .filter((m) => isLocalModule(m))
    .map((m) =>
      fs.copySync(path.resolve(sourcePath, m), path.resolve(destination, m)),
    );
}

async function gatherInfo(
  token: string,
  terraformRemoteHostname: string,
  projectName?: string,
  projectDescription?: string,
): Promise<GatheredInfo> {
  const currentDirectory = path.basename(process.cwd());
  const projectDescriptionDefault =
    "A simple getting started project for cdktn.";

  const projectNameInfo =
    projectName ||
    (await input({
      message: "Project Name",
      default: currentDirectory,
    }));

  const projectDescriptionInfo =
    projectDescription ||
    (await input({
      message: "Project Description",
      default: projectDescriptionDefault,
    }));

  // A token is only obtained when a remote backend was explicitly requested
  // with --cloud or --tfe-hostname, so no further confirmation is needed.
  const isRemote = token != "";

  const project: Project = {
    Name: projectNameInfo,
    Description: projectDescriptionInfo,
    OrganizationName: "",
    WorkspaceName: "",
    TerraformRemoteHostname: isRemote ? terraformRemoteHostname : "",
  };

  if (isRemote) {
    console.log(chalkColour`\nDetected {blueBright Terraform Cloud} token.`);
    console.log(
      chalkColour`\nWe will now set up {blueBright Terraform Cloud} for your project.\n`,
    );
    const organizationIds = await terraformCloudClient.getOrganizationIds(
      terraformRemoteHostname,
      token,
    );

    if (organizationIds.length == 0) {
      throw Errors.Usage(
        `You must be part of an organization in Terraform Cloud in order to use it as a RemoteBackend or CloudBackend.
You can create one here: https://${terraformRemoteHostname}/app/organizations/new`,
      );
    }

    // todo: add validation for the organization name and workspace. add error handling
    const organizationSelect = await select({
      message: "Terraform Cloud Organization Name",
      choices: organizationIds.map((value) => ({ name: value, value })),
    });

    console.log(
      chalkColour`\nWe are going to create a new {blueBright Terraform Cloud Workspace} for your project.\n`,
    );

    let workspaceName;
    while (!workspaceName) {
      const tryWorkspaceName = await input({
        message: `Terraform Cloud Workspace Name`,
        default: project.Name,
      });

      const isWorkspaceNameTaken =
        await terraformCloudClient.isExistingWorkspaceWithName(
          terraformRemoteHostname,
          organizationSelect,
          tryWorkspaceName,
          token,
        );
      if (!isWorkspaceNameTaken) {
        workspaceName = tryWorkspaceName;
        break;
      }
      console.log(
        chalkColour`{redBright Error:} A workspace with the name {blueBright ${tryWorkspaceName}} already exists in the organization {blueBright ${organizationSelect}}. Please choose a different name.`,
      );
    }

    project.OrganizationName = organizationSelect;
    project.WorkspaceName = workspaceName;
  }

  return {
    projectInfo: project,
    useTerraformCloud: isRemote,
  };
}

async function getTerraformProject(
  nonInteractive: boolean,
): Promise<string | undefined> {
  if (!isInteractiveTerminal() || nonInteractive) {
    return Promise.resolve(undefined);
  }
  const shouldUseTerraformProject = await confirm({
    message: "Do you want to start from an existing Terraform project?",
    default: false,
  });

  if (!shouldUseTerraformProject) {
    return undefined;
  }

  let terraformProject = await input({
    message: "Please enter the path to the Terraform project",
    default: "",
  });

  if (!terraformProject || terraformProject === "") {
    return undefined;
  }

  if (!path.isAbsolute(terraformProject)) {
    terraformProject = path.resolve(process.cwd(), terraformProject);
  }

  if (!fs.existsSync(terraformProject)) {
    throw Errors.Usage(
      `Could not find folder '${terraformProject}' to initialize from.`,
    );
  }

  return terraformProject;
}

/**
 *
 * @param templateName either the name of built-in templates or an url pointing to a zip archive
 */
async function getTemplate(
  templateName: string,
  nonInteractive: boolean,
): Promise<Template> {
  if (templateName == "") {
    if (nonInteractive) {
      throw Errors.Usage(
        "You are trying to initialize a project without specifying a template in non-interactive mode. This can also happen when running cdktn convert against a project not using Typescript, since we need to create a temporary cdktn project for an accurate translation. Please specify a template using the --template option in init or --language in convert.",
      );
    }
    const templateOptionRemote = "<remote zip file>";
    const options = [...templates, templateOptionRemote];
    // Prompt for template
    const selection = await select({
      message: "What template do you want to use?",
      choices: options.map((value) => ({ name: value, value })),
    });

    if (selection === templateOptionRemote) {
      const remoteTemplateName = await input({
        message:
          "Please enter an URL pointing to the template zip file you want to use:",
        validate: (value: string) => {
          if (value === "") {
            return "Url can not be empty";
          } else {
            return true;
          }
        },
      });

      templateName = remoteTemplateName;
    } else {
      templateName = selection;
      console.log(
        chalkColour`\n{whiteBright Initializing a project using the {greenBright ${templateName}} template.}`,
      );
    }
  }

  // treat as remote url
  if (!templates.includes(templateName)) {
    return fetchRemoteTemplate(templateName);
  } else {
    return {
      Name: templateName,
      Path: path.join(templatesDir, templateName),
    };
  }
}

async function fetchRemoteTemplate(templateUrl: string): Promise<Template> {
  console.log(
    chalkColour`Fetching remote template from: {whiteBright ${templateUrl}}`,
  );
  try {
    const url = new URL(templateUrl);
    const remoteFileName = path.basename(url.pathname) || "template.zip";
    logger.trace(
      `Detected remote file name to be "${remoteFileName}" out of template URL "${templateUrl}"`,
    );

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "cdktf."));
    const tmpZipFile = path.join(tmpDir, remoteFileName);
    const zipExtractDir = path.join(tmpDir, "extracted");

    logger.trace(
      `Downloading "${remoteFileName}" to temporary directory "${tmpDir}"`,
    );
    console.log(
      chalkColour`Downloading "{whiteBright ${remoteFileName}}" to temporary directory`,
    );
    await downloadFile(url.href, tmpZipFile);

    console.log("Extracting zip file");
    await extract(tmpZipFile, { dir: zipExtractDir });

    // walk directory to find cdktf.json as the extracted directory contains a root directory with unknown name
    // this also allows nesting the template itself into a sub directory and having a root directory with an unrelated README
    console.log(
      chalkColour`Looking for directory containing {whiteBright cdktf.json}`,
    );
    const templatePath = await findCdkTfJsonDirectory(zipExtractDir);

    if (!templatePath) {
      console.error(
        chalkColour`Could not find a {whiteBright cdktf.json} in the extracted directory`,
      );
      process.exit(1);
    }

    return {
      Name: path.parse(remoteFileName).name, // strips .zip from filename
      Path: templatePath,
      cleanupTemporaryFiles: async () => {
        console.log("Clearing up temporary directory of remote template");
        await fs.remove(tmpDir);
      },
    };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ERR_INVALID_URL") {
      console.error(
        chalkColour`Could not download template: {redBright the supplied url is invalid}`,
      );
      console.error(
        chalkColour`Please supply a valid url (including the protocol) or use one of the built-in templates.`,
      );
      process.exit(1);
    }
    if (e instanceof HttpError) {
      console.error(
        chalkColour`Could not download template: {redBright ${e.message}}`,
      );
      process.exit(1);
    }

    console.error(e);
    process.exit(1);
  }
}

async function findCdkTfJsonDirectory(rootDir: string): Promise<string | null> {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });

  // Built-in templates ship cdktf.json{{}}, which sscaff renders to cdktf.json; remote templates copied from them may too
  if (
    entries.some(
      (entry) => entry.name === "cdktf.json" || entry.name === "cdktf.json{{}}",
    )
  ) {
    return rootDir;
  }
  for (const entry of entries) {
    // Dirents don't follow symlinks, so the search stays inside the extracted archive
    if (entry.isDirectory()) {
      const dir = await findCdkTfJsonDirectory(path.join(rootDir, entry.name));
      if (dir) return dir;
      // else continue with next sub directory
    }
  }
  return null;
}

interface Template {
  Name: string;
  Path: string;
  cleanupTemporaryFiles?: () => Promise<void>;
}

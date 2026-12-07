/**
 * Copyright (c) HashiCorp, Inc.
 * SPDX-License-Identifier: MPL-2.0
 */

import { IDependable } from "constructs";
import { TerraformStack } from "./terraform-stack";

export const noAppFound = (constructPath: string) =>
  new Error(
    `No app could be identified for the construct at path '${constructPath}' (likely a TerraformStack).
The scope of CDKTN's TerraformStack class is a single App instance created by 'const app = new App()'. The App is your project's root, holding project configuration and validations.
Learn more about the App: https://cdktn.io/docs/concepts/cdktn-architecture#app-class
    `,
  );

export const hostedStackInvalidHost = (stackPath: string, hostPath: string) =>
  new Error(
    `Cannot attach the TerraformStack at '${stackPath}' to the host at '${hostPath}': the host must be a construct that is a strict ancestor of the stack, must not be a TerraformStack, and must not be inside another TerraformStack.`,
  );

export const hostedStackAlreadyAttached = (
  subject: string,
  existingPath: string,
) =>
  new Error(
    `${subject} already has a hosted TerraformStack attached ('${existingPath}'). A host holds exactly one TerraformStack and a TerraformStack can be attached to one host only.`,
  );

export const crossStackReferenceWithHostedStack = (
  fromPath: string,
  toPath: string,
) =>
  new Error(
    `Cannot reference an element of the TerraformStack at '${fromPath}' from the TerraformStack at '${toPath}': cross-stack references are not supported for a stack that is hosted in a foreign construct tree (TerraformStack.attachToHost). Put both elements in the same hosted stack`,
  );

export const hostedSynthesisUnhostedStack = (stackPath: string) =>
  new Error(
    `Cannot synthesize the TerraformStack at '${stackPath}' with HostedSynthesis: it is not hosted. Call TerraformStack.attachToHost first, or synthesize it through a cdktn App.`,
  );

export const hostedStackIdCollision = (id: string, paths: string[]) =>
  new Error(
    `Cannot synthesize the hosted stacks together: the stacks at ${paths
      .map((p) => `'${p}'`)
      .join(
        ", ",
      )} share the stack id '${id}', which names their output directory. Give each hosted stack a unique id.`,
  );

export const constructsOutsideOfStacks = (paths: string[]) => {
  const bulletList = paths.map((p) => `  - ${p}`).join("\n");
  return new Error(
    `Found constructs outside of a TerraformStack (did you pass scope=app instead of scope=stack?):\n${bulletList}
`,
  );
};

export const appValidationFailure = (errorList: string) =>
  new Error(
    `App-level validation failed with the following errors:\n  ${errorList}
Validations allow for dynamic verification of your project.
To skip validations, add 'skipValidation: true' to your App config.
    `,
  );

export const prepareDidNotConverge = (stackPath: string, passes: number) =>
  new Error(
    `${stackPath ? `Stack '${stackPath}'` : "The app"} still created new elements after ${passes} passes over its elements. An element's toTerraform() (or something it resolves) creates elements that in turn create elements without end; make the creation idempotent (look up an existing child before creating one).
    `,
  );

export const providerVersionMismatch = () =>
  new Error(
    `Version mismatch detected: Your provider bindings are built for an older version of CDKTn.
Upgrade your pre-built provider or re-run cdktn get with a more recent version (>= 0.10) of the cdktn-cli.
    `,
  );

export const assetOutOfScopeOfCDKTFJson = (id: string, configPath: string) =>
  new Error(
    `TerraformAsset ${id} was created with a relative path '${configPath}', but we cannot find the cdktf.json within your current working directory '${process.cwd()}'

The cdktf.json file is needed to establish the base for the relative path (the '.' in './foo/bar').

Place a cdktf.json at the root of your project. Learn more: https://cdktn.io/docs/create-and-deploy/configuration-file
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets
`,
  );

export const assetExpectsDirectory = (id: string, configPath: string) =>
  new Error(
    `TerraformAsset ${id} expects path to point to a directory. Instead, this file was passed: '${configPath}'. Please correct the path to point to a directory.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets
    `,
  );

export const assetTypeNotImplemented = () =>
  new Error(`Asset type is not implemented.
Possible Asset types include: FILE, DIRECTORY, and ARCHIVE.
Take one of these values from the AssetType Enum.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets
  `);

export const assetHashConflictingExcludeOptions = () =>
  new Error(
    `Both 'exclude' and 'ignoreStrategy' were passed to AssetHash.of(), but 'ignoreStrategy' replaces 'exclude' rather than combining with it. Pass only one.`,
  );

export const assetStagingConflictingExcludeOptions = (id: string) =>
  new Error(
    `TerraformAsset ${id} was configured with both 'exclude' and 'ignoreStrategy', but 'ignoreStrategy' replaces 'exclude' rather than combining with it. Pass only one.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetHashTypeCustomRequiresHash = (id: string) =>
  new Error(
    `TerraformAsset ${id} was configured with assetHashType 'CUSTOM' but no 'assetHash'. A custom hash type requires an explicit 'assetHash' value.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetHashConflictingHashType = (id: string) =>
  new Error(
    `TerraformAsset ${id} was configured with an explicit 'assetHash', so 'assetHashType' must be undefined or 'CUSTOM'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetHashTypeUnknown = (id: string, assetHashType: unknown) =>
  new Error(
    `TerraformAsset ${id} was configured with an unknown assetHashType '${String(assetHashType)}'. Use one of AssetHashType.SOURCE, AssetHashType.OUTPUT, or AssetHashType.CUSTOM.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetHashOutOfScopeCdktnJson = (configPath: string) =>
  new Error(
    `AssetHash.of() was called with a relative path '${configPath}', but we cannot find the cdktf.json above your current working directory '${process.cwd()}'

The cdktf.json file is needed to establish the base for the relative path (the '.' in './foo/bar'), so that the hash matches TerraformAsset for the same source.

Place a cdktf.json at the root of your project, or pass an absolute path. Learn more: https://cdktn.io/docs/create-and-deploy/configuration-file
`,
  );

export const assetHashInvalid = (id: string, assetHash: string) =>
  new Error(
    `TerraformAsset ${id} resolved an 'assetHash' of '${assetHash}', but it names the staged asset file and so may only contain letters, digits, '_', '.' and '-'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingBundlerOutputNotDirectory = (
  id: string,
  produced: string,
) =>
  new Error(
    `TerraformAsset ${id}'s bundler returned a directory result at '${produced}', which is not a directory. Return 'BundleResult.file(...)' for a single-file artifact, or write a directory into 'options.outputDir' and return 'BundleResult.directory(...)'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingBundlerDeclined = (id: string) =>
  new Error(
    `TerraformAsset ${id}'s bundler declined to run, and a bundler used on its own has nothing to fall back to. Make sure the bundler can run in this environment, or combine it with a fallback using 'ChainBundler.of(...)'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingBundlerOutputNotFile = (
  id: string,
  produced: string,
) =>
  new Error(
    `TerraformAsset ${id}'s bundler returned a file result at '${produced}', which is not a file. Return 'BundleResult.directory(...)' for a directory artifact, or write a single file into 'options.outputDir' and return 'BundleResult.file(...)'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingBundlerFileOutputNeedsFilePackaging = (id: string) =>
  new Error(
    `TerraformAsset ${id}'s bundler produced a single-file artifact (BundleResult.file), which stages verbatim and so needs AssetType.FILE. Use AssetType.FILE for a file-producing bundler, or have the bundler return a directory (BundleResult.directory) for AssetType.DIRECTORY or AssetType.ARCHIVE.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingBundlerDirectoryOutputNeedsDirectoryPackaging = (
  id: string,
) =>
  new Error(
    `TerraformAsset ${id}'s bundler produced a directory artifact (BundleResult.directory), but AssetType.FILE stages a single file verbatim. Use AssetType.DIRECTORY or AssetType.ARCHIVE with a directory-producing bundler, or have the bundler return a single file (BundleResult.file) for AssetType.FILE.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetStagingAlreadyStaged = (id: string) =>
  new Error(
    `TerraformAsset ${id} was already staged. An AssetStaging stages exactly once — its bundler output is captured on the first call and cannot be rebuilt or restaged.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const assetBundlerOutputFileNameInvalid = (
  id: string,
  outputFileName: string,
) =>
  new Error(
    `TerraformAsset ${id} was given a bundler with an invalid outputFileName '${outputFileName}'. It names the staged artifact file, so it must be a plain file name — not empty, '.', '..', absolute, or containing '/' or '\\'.
Learn more about TerraformAsset: https://cdktn.io/docs/concepts/assets`,
  );

export const chainBundlerRequiresAtLeastOneBundler = () =>
  new Error(
    `ChainBundler.of() requires at least one bundler. At least one bundler must be able to run in this environment.`,
  );

export const chainBundlerConflictingOutputFileName = (names: string[]) =>
  new Error(
    `ChainBundler legs declare conflicting outputFileName values (${names.join(", ")}). The staged name is fixed before any leg runs, so all legs that set it must agree.`,
  );

export const chainBundlerAllDeclined = (tried: number) =>
  new Error(
    `Every bundler in the ChainBundler declined to run (${tried} tried). At least one must be able to run in this environment.`,
  );

export const dynamicBlockNotSupported = (_foreachExpression: string) =>
  new Error(
    `We do not support directly resolving a TerraformDynamicBlock. Dynamic blocks are only supported on block attributes of resources, data sources, and providers.

You can create a TerraformDynamicBlock by calling '.dynamic' on a TerraformIterator instance.

The following expression was used for the dynamic block: .dynamic({
  ${_foreachExpression}
})
`,
  );

export const unresolvedTokenInConstructId = (id: string) =>
  new Error(
    `You cannot use a token (e.g., a reference to an attribute) as the id of a construct. Ids of constructs must be known at synthesis time, and token values are only known when Terraform runs. Please use a concrete value for your constructs ID instead.
You passed the following id: "${id}"
`,
  );

export const iteratorOnResourceWithCount = () =>
  new Error(
    `You cannot create an iterator from a resource with a count argument.
Instead, reuse this resource's TerraformCount instance in the resource you want to use as an iterator.

If you want to use an iterator to populate a list attribute, replace the count on the resource with an iterator passed into the forEach argument.`,
  );

export const iteratorOnResourceWithoutForEach = () =>
  new Error(`Cannot create an iterator from a resource without a forEach argument. If you want to create more instances of this resource, pass an iterator to the forEach argument of the resource first.
  `);

export const modulesWithSameAlias = (alias: string) =>
  new Error(`Multiple providers have the same alias: "${alias}"
Each provider must have a unique alias when passing multiple providers of the same type to modules.
  `);

export const moveTargetAlreadySet = (
  target: string,
  friendlyUniqueId: string | undefined,
) =>
  new Error(`Target "${target}" has already been used for the construct ${friendlyUniqueId}.
Target must be a string that is unique across all resources in the same stack.`);

export const moveTargetNotSet = (target: string, entries: string) =>
  new Error(`Target "${target}" has not been set.
You tried to move a resource without a target.
Call .addMoveTarget("${target}") on the instance of the resource you want to move this resource to.

Alternatively, you can use one of the following targets (in case you had a typo):
${entries}
`);

export const movedToResourceOfDifferentType = (
  moveTarget: string,
  originalResourceType: string,
  destinationResourceType: string,
) =>
  new Error(`We do not support moving resources to a different type.

The destination "${moveTarget}"'s resource type ${destinationResourceType} differs from the original resource type (${originalResourceType}) you are trying to move.

If this was intentional, try importing the existing resource into your target instead. Learn more:
https://cdktn.io/docs/concepts/resources#importing-resources

Note that you must manually remove the original resource from your state file after importing it. Use the "terraform state rm" command in the output directory of the stack you defined this resource in. Learn more:
https://developer.hashicorp.com/terraform/cli/commands/state/rm
`);

export const resourceGivenTwoMoveOperationsByTargetAndId = (
  id: string,
  existingTarget: string,
  newMove: { to: string; from: string },
) =>
  new Error(`
The resource ${id} has been given two different move operations.

Move target: "${existingTarget}"
Move by id: {
  from: ${newMove.from}
  to: ${newMove.to}
}

Only one move operation can occur per plan/apply. Remove one of the operations.

Learn more about moving resources: https://cdktn.io/docs/examples-and-guides/refactoring#:~:text=Moving%20%26%20Renaming%20Resources%20Within%20a%20Stack
`);

export const resourceGivenTwoMoveOperationsById = (
  id: string,
  existingMove: { to: string; from: string },
  newMove: { to: string; from: string },
) =>
  new Error(`
The resource ${id} has been given two different move operations.

{
  from: ${existingMove.from}
  to: ${existingMove.to}
}
{
  from: ${newMove.from}
  to: ${newMove.to} (Resource calling the move to operation)
}

Only one move operation can occur per plan/apply. Remove one of the operations.

Learn more about moving resources: https://cdktn.io/docs/examples-and-guides/refactoring#:~:text=Moving%20%26%20Renaming%20Resources%20Within%20a%20Stack
`);

export const resourceGivenTwoMoveOperationsByTarget = (
  resourceId: string,
  existingMoveTarget: string,
  newMoveTarget: string,
) =>
  new Error(`The resource ${resourceId} has been given two different moveTargets: "${newMoveTarget}" and "${existingMoveTarget}"

A resource can only be moved once per plan/apply.

Learn more about moving resources: https://cdktn.io/docs/examples-and-guides/refactoring#:~:text=Moving%20%26%20Renaming%20Resources%20Within%20a%20Stack
`);

export const stackContainsDisallowedChar = (
  stackId: string,
  invalidChar: string,
) =>
  new Error(`Cannot create Terraform stack with id "${stackId}". It contains an invalid glob character: "${invalidChar}".

Glob characters are not supported in stack names because we use them to deploy and destroy multiple stacks. For example, 'cdktn deploy \`*-production\`' deploys all stacks with names that end in '-production'.
`);

export const stackIdContainsWhitespace = (stackId: string) =>
  new Error(`Cannot create TerraformStack with id "${stackId}". It contains a whitespace character.

Please remove any whitespace characters in your TerraformStack id, like so: "${stackId.replace(
    /\s/g,
    "",
  )}"
`);

export const noStackForConstruct = (constructPath: string, hint: string) =>
  new Error(`No stack could be identified for the construct at path '${constructPath}'${hint}

You can only use constructs as part of a TerraformStack.

To learn more about Constructs vs. TerraformStacks, refer to: https://cdktn.io/docs/concepts/constructs#:~:text=Constructs%20vs.%20Stacks
`);

export const stackHasCircularDependency = (
  thisStack: TerraformStack,
  dependency: TerraformStack,
) =>
  new Error(`Cannot add dependency ${dependency} to ${thisStack}, because it would cause a circular dependency.

TerraformStack ${dependency} is already dependent on ${thisStack} directly, or dependent on a TerraformStack within ${thisStack}.

To learn more about circular dependency references, refer to: https://cdktn.io/docs/concepts/stacks#:~:text=Cross%2DStack%20References
`);

export const stackValidationFailure = (errorList: string) =>
  new Error(`Validation failed with the following errors:\n  ${errorList}

If you wish to ignore these validations, pass 'skipValidation: true' to your App configuration.
`);

export const matchersPathIsNotDirectory = (functionName: string) =>
  new Error(`Path is not a directory.

Ensure you are passing the result of Testing.fullSynth('stack instance') to '${functionName}', not Testing.synth('stack instance').

Testing.fullSynth returns a file path to a temporary testing environment. Testing.synth returns the JSON representation of your stack.

To learn more about testing in CDKTN, refer to: https://cdktn.io/docs/test/unit-tests`);

export const matchersFoundErrorsInStack = (
  errorCount: any,
  stackName: string,
  diagnostics: string,
) =>
  new Error(`Found ${errorCount} Errors in stack ${stackName}: ${diagnostics}

These errors are not test failures, but issues with the underlying TerraformStack being tested. Fix the above issues before running your tests again.
`);

export const jestNotInstantiated = () =>
  new Error(`Jest was not properly instantiated.

Ensure you have a 'setup.js' file in your project's directory that calls 'cdktn.Testing.setupJest()'.

To learn more about setting up testing, refer to: https://cdktn.io/docs/test/unit-tests#:~:text=Add%20Testing%20to%20Your%20Application
`);

export const expectNotGloballyAccessible = () =>
  new Error(`The expect function is not globally accessible.

To learn more about setting up testing, refer to: https://cdktn.io/docs/test/unit-tests#:~:text=Add%20Testing%20to%20Your%20Application
`);

export const invalidStack = (functionName: string, stackContent: string) =>
  new Error(`Invalid JSON string passed: ${stackContent}


Ensure you are passing the result of Testing.synth('stack instance') to '${functionName}', not Testing.fullSynth('stack instance').


Testing.synth returns the JSON representation of your stack. CDKTN can use assertions with this JSON to check the composition of your stacks, like so: "Testing.toHaveResource(Testing.synth('TerraformStack instance'), S3Bucket)"

Testing.fullSynth returns a file path to a temporary testing environment.

To learn more about testing in CDKTN, refer to: https://cdktn.io/docs/test/unit-tests
`);

export const targetNotResolvableWithOverrides = (target: string) =>
  new Error(`Target (${target}) cannot be a resolvable token if you specified overrides. Replace the value of the field you are overriding with a static value.

To learn more about Tokens, refer to: https://cdktn.io/docs/concepts/tokens
`);

export const sourceOrTargetNotAnObject = (
  source: string,
  sourceType: string,
  target: string,
  targetType: string,
) =>
  new Error(`An issue occurred during the synthesization of your Terraform configuration.

Both the source element (${source}) and its containing target element (${target}) must be objects.

Type of source: ${sourceType}
Type of target: ${targetType}
`);

export const constructDependencyBelowV10 = () =>
  new Error(`Version mismatch! CDKTN version 0.6 requires your constructs version to be v10 or above.

Update your constructs dependency: https://cdktn.io/docs/release/upgrade-guide-v0-6
`);

export const cloudBackendWorkspaceIsNotDefinedByName = () =>
  new Error(`The Cloud backend only supports cross-stack references if the workspace is defined by name (not by tags).

To use cross-stack references, replace all mentions of 'TaggedCloudWorkspaces' with 'NamedCloudWorkspace', like so:

new CloudBackend(stack, {
  ...
  workspaces: new NamedCloudWorkspace("my-app"),
});

To learn more about Remote Backends, refer to: https://cdktn.io/docs/concepts/remote-backends
`);

export const valueContainsUnescapedQuotes = (value: string) =>
  new Error(
    `Your value, '${value}', has unescaped double quotes in it, so it cannot be used as a value.

To safely use the value, use Fn.rawString on your string, like so:

Fn.rawString('${value}')

Doing this ensures CDKTN and Terraform interpret your values correctly.

To learn more about built in Terraform functions within CDKTN, refer to: https://cdktn.io/docs/concepts/functions
`,
  );

export const encounteredAnnotationWithLevelError = (errors: string) =>
  new Error(`Encountered Annotations with level "ERROR":\n${errors}

Either fix the issues above, or set the environment variable CDKTF_CONTINUE_SYNTH_ON_ERROR_ANNOTATIONS to ignore these annotations.
`);

export const valueIsInvalidStringOrToken = (value: string) =>
  new Error(
    `'${value}' is not a valid string nor a token. This function only accepts strings or tokens resolving to strings. Please change your code accordingly.`,
  );

export const valueIsInvalidNumberOrToken = (value: string) =>
  new Error(
    `${value} is not a valid number nor a token. This function only accepts numbers or tokens resolving to numbers. Please change your code accordingly.`,
  );

export const listElementIsOfWrongType = (
  value: any[],
  position: number,
  error: unknown,
) =>
  new Error(
    `Element in list ${value} at position ${position} is not the right type: ${error}.
    Please ensure all elements in the list are the correct type for this function.`,
  );

export const functionReceivedWrongNumberOfArgs = (
  name: string,
  argValidatorsLength: number,
  argsLength: number,
) =>
  new Error(
    `Function ${name} takes ${argValidatorsLength} arguments, but ${argsLength} were provided. Please add the missing arguments to the function.`,
  );

export const functionArgumentValidationFailure = (
  argNumber: number,
  name: string,
  error: unknown,
) =>
  new Error(
    `Argument ${argNumber} of ${name} failed the validation: ${error}. Please change your code to pass a valid value for this argument.`,
  );

export const cannotCalcIdForEmptySetOfComponents = () =>
  new Error(
    `Unable to calculate a unique id for an empty set of components.

    This happens when you attempt to create a unique id, but do not pass in any construct node ids. This means your construct likely has no parent, which is not allowed.

    Please make sure your construct has a parent. For example: 'new App(this)' or 'new TerraformStack(this, 'stack')'.`,
  );

export const stringValueAddedToReferenceList = (listToken: string[]) =>
  new Error(
    `Cannot add elements to list token, got: ${listToken}.

    We expect the elements of a tokenized string array to be a single token string. For example, ["&{TfToken[Token.1]}"].

    One element in your array consists of more than a single value. To add values to a tokenized list, use Terraform functions instead. For example: 'Fn.concat([yourReferencedList, ["my", "new", "items"]])'.`,
  );

export const cannotConcatenateStringsInTokenizedStringArray = (
  listToken: string,
) =>
  new Error(
    `Cannot concatenate strings in a tokenized string array, got: ${listToken}.

    We expect the elements of a tokenized string array to be a single token string. For example, ["&{TfToken[Token.1]}"]. One element in your array consists of something other than a single token.

    You are likely mutating the value inside your array, which CDKTN cannot resolve into the appropriate runtime value.`,
  );

export const numberValueAddedToReferenceList = (listToken: number[]) =>
  new Error(
    `Cannot add elements to list token, got: ${listToken}.

    We use tokens to represent runtime values (e.g., references to attributes of resource or data sources). List tokens don't contain the actual values because those are only available at apply time, whereas tokens are present during compile time.

    If you want to add a value to a tokenized list, use a Terraform function instead. For example: Fn.concat([yourReferencedList, [42, 43, 44]]).`,
  );

export const mapValueAddedToReferenceList = (mapToken: string) =>
  new Error(
    `Cannot add elements to map token, got: ${mapToken}. This can happen if you merge multiple maps, or if you add a new key value pair to the map token.

    We use tokens to represent runtime values (e.g., references to attributes of resource or data sources). List tokens don't contain the actual values because those are only available at apply time, whereas tokens are present during compile time.

    Instead of adding the value to the tokenized map, use a Terraform function. For example: Fn.merge([yourReferencedMap, { your: 'value' }]). This creates a new map Token for a value, which could get rendered as:
    merge(my_resource.resource_name.one_specific_map_attribute, { your: ' value' })`,
  );

export const cannotConcatenateStringsInTokenizedMap = (tokenizedMap: any) =>
  new Error(
    `Cannot concatenate strings in a tokenized map, got: ${tokenizedMap}.

    We expect the elements of a tokenized string array to be a single token string. For example, ["&{TfToken[Token.1]}"]. A key in your map consists of more than a string token (e.g., the Token and a static string or multiple Tokens).

    This can happen if you mutate the key of the map. Do not mutate tokenized Maps, because it makes it impossible for CDKTN to translate them.`,
  );

export const doesNotImplementDependableTrait = (instance: IDependable) =>
  new Error(`${instance} does not implement DependableTrait`);

export const canOnlyEncodePositiveIntegers = () =>
  new Error(
    `Can only encode positive integers into Tokens. This is a bug in CDKTN, please file a bug report.`,
  );

export const indexTooLargeToEncode = (index: number) =>
  new Error(
    `Received an index too large to encode into a Token :${index}.

    This happens if you have too many Tokens in a single CDKTN application. This can also occur if you are accidentally creating numeric tokens in an infinite loop. For example, calling 'Token.asNumber()' too many times.

    If you reach the maximum number of allowed Tokens (a limitation imposed by the way we encode Tokens and separate them from real numeric values) you can work around this issue by dividing a single application into multiple applications.`,
  );

export const argToIntrinsicMustBePlainValue = (
  value: any,
  creationStack: string[] | undefined,
) => {
  const createdAt = creationStack?.length
    ? ` created at:\n${creationStack.join("\n")}`
    : "";
  return new Error(
    `You can only use a plain value (not a function) while creating an Intrinsic token. We received the value '${value}'${createdAt}. If you want to use a function, please use the Lazy class. For example:  Lazy.anyValue({ produce: () => "Hello World" }).`,
  );
};

export const unableToResolveCircularReference = (pathName: string) =>
  new Error(`Unable to resolve object tree with circular reference at '${pathName}'.

The depth of your object tree is over 200, indicating you probably have a cyclical reference. Inspect the construct creating this cyclic reference (most likely in '${pathName}') and ensure it does not infinitely nest constructs.`);

export const cannotResolveFunction = (pathName: string, obj: any) =>
  new Error(`Trying to resolve a non-data object (e.g., a function) at '${pathName}': ${obj}. Only tokens are supported for lazy evaluation.

If you want to use a lazily computed value, use the Lazy class. For example:  Lazy.stringValue({ produce: () => "Hello World" })`);

const LIST_ERROR_EXPLANATION = `In CDKTN, we represent lists, with values unknown until after runtime, as arrays with a single element— a string token (["Token.1"]).


We do this because CDKTN does not know the length of the list at compile time, meaning CDKTN has yet to invoke Terraform to communicate with the cloud provider. CDKTN later invokes Terraform on the synthesized static JSON file.

Because we don't know the length of the list, we can not differentiate if the list was accessed at the first or last index, or as part of a loop. To avoid this ambiguity:

- If you want to access a singular item, use 'Fn.element(list, 0)'. Do not use 'list[0]'.
- If you want to loop over the list use 'TerraformIterator.fromList(list)'. Do not use a 'for' or 'forEach' loop.

Learn more about tokens: https://cdktn.io/docs/concepts/tokens
Learn more about iterators: https://cdktn.io/docs/concepts/iterators`;

const MAP_ERROR_EXPLANATION = `
In CDKTN, we represent maps, with values unknown until after runtime, as objects with a single key-value pair where the value is a string token. For example: '{ "&{TfToken[Token.1]}": "String Map Token Value" }'.

We do this because CDKTN does not know the length of the list at compile time, meaning CDKTN has yet to invoke Terraform to communicate with the cloud provider. CDKTN later invokes Terraform on the synthesized static JSON file.

Because we don't know the contents of the map, we can not differentiate if the map was accessed, or used as part of a loop. To avoid this ambiguity:

- To access a singular item use 'Fn.lookup(map, key)'. Do not use 'map[key]'.
- If you want to loop over the map use 'TerraformIterator.fromMap(map)'. Do not use a 'for' loop or iterate over 'Object.entries(map)' with 'forEach'.

Learn more about tokens: https://cdktn.io/docs/concepts/tokens
Learn more about iterators: https://cdktn.io/docs/concepts/iterators`;

export const encodedListTokenInScalarStringContext = () =>
  new Error(`Found an encoded list token string in a scalar string context.
${LIST_ERROR_EXPLANATION}`);

export const encodedMapTokenInScalarStringContext = () =>
  new Error(`Found an encoded map token in a scalar string context.
${MAP_ERROR_EXPLANATION}`);

export const encodedMapTokenInScalarNumberContext = () =>
  new Error(`Found an encoded map token in a scalar number context.
${MAP_ERROR_EXPLANATION}`);

export const constructsCannotBeResolved = (pathName: string) =>
  new Error(`Trying to 'resolve()' a Construct at '${pathName}'.

This often means an unintended cyclic dependency in your construct tree, leading to the resolution stuck in an infinite loop that fails.
This can happen if the scope passed into this construct is also part of its subtree.

To resolve this issue, refactor your code to avoid this cyclic dependency by changing the scope of this construct.`);

export const mapKeyMustResolveToString = (
  pathName: string,
  key: string,
  resolvedKey: any,
) =>
  new Error(
    `At "${pathName}" a map uses the key "${key}", meaning that key must resolve to a string. However, it resolves to a ${typeof resolvedKey} with the value ${JSON.stringify(
      resolvedKey,
    )}. To fix this, change the Token to resolve to a string.`,
  );

const unknownTokenExplanation = `This means you are trying to access a Token value that does not exist. This can only happen if the Token is from another CDK (i.e., AWS CDK, CDK8s, etc.) and is unknown to this CDKTN Application. You either need to make the other CDK resolve this Token before CDKTN tries to resolve it, or work around using this Token at all.

If this error occurs without another CDK (or a value looking like a Token) involved, please file a bug.`;

export const unknownNumberTokenFound = () =>
  new Error(
    `Encoded representation of unknown number Token found. ${unknownTokenExplanation}`,
  );

export const unrecognizedTokenKey = (key: string) =>
  new Error(`Unrecognized Token Key '${key}'. ${unknownTokenExplanation}`);

export const IdIncludesUnresolvedTokens = (unresolvedTokens: string) =>
  new Error(
    `This construct (or its parent construct) is configured with an ID that contains a Token: ${unresolvedTokens}. This is not allowed because IDs must be known statically during synthesis. Token values are only known during the apply stage, therefore they cannot be used in IDs. Please use a concrete value for your constructs ID instead.`,
  );

export const assetCanNotCreateZipArchive = (
  src: string,
  dest: string,
  error: Error,
) =>
  new Error(
    `A TerraformAsset trying to zip archive '${src}' into ${dest} failed: ${error}`,
  );

export const assetSymlinkEscapesRoot = (
  linkPath: string,
  target: string,
  root: string,
) =>
  new Error(
    `A TerraformAsset symlink at '${linkPath}' targets '${target}', which resolves outside the asset root '${root}'. CDK Terrain only archives symlinks that resolve inside the asset root, because a link outside it (including a Windows drive-letter or UNC target) cannot be made portable across extraction locations. Exclude this entry, or use a bundler (IAssetBundler) that dereferences the link before packaging.`,
  );

export const assetSymlinkNeedsDeveloperMode = (
  linkPath: string,
  error: Error,
) =>
  new Error(
    `A TerraformAsset could not create the symlink at '${linkPath}': ${error.message}
A file-target symlink on Windows needs Developer Mode or an elevated shell. CDK Terrain can fall back to a junction only for a directory target, since junctions cannot represent a file. Enable Developer Mode, run elevated, or exclude this entry.`,
  );

export const unknownProviderFeature = (feature: string) =>
  new Error(
    `Unknown provider-protocol feature "${feature}" passed to registerProviderFeatureUsage. This is an internal cdktn API intended to be called by generated provider bindings, not user code; if you did not call it directly, please file a bug report.`,
  );

export const multipleOpenTofuEncryptions = (stackPath: string) =>
  new Error(
    `The stack at '${stackPath}' already has an OpenTofuEncryption. OpenTofu allows one encryption block per configuration, so configure state, plan and remote state on the existing one.`,
  );

export const openTofuEncryptionDuplicate = (address: string) =>
  new Error(
    `OpenTofuEncryption uses two different objects named ${address}. Reuse one object, or give each key provider and method of the same type its own name.`,
  );

export const invalidOpenTofuRemoteStateSource = () =>
  new Error(
    `An OpenTofuEncryption remote state source needs exactly one of fromStack and dataSource.`,
  );

export const duplicateOpenTofuRemoteStateSource = (path: string) =>
  new Error(
    `OpenTofuEncryption already has a remote state source for '${path}'. OpenTofu decrypts each data source one way, so configure it once.`,
  );

export const foreignOpenTofuRemoteStateSource = (
  dataSource: string,
  stack: string,
) =>
  new Error(
    `The remote state data source at '${dataSource}' isn't in the stack at '${stack}'. OpenTofuEncryption can only decrypt its own stack's data sources; use fromStack for another stack's outputs.`,
  );

export const invalidOpenTofuPbkdf2Passphrase = (name: string) =>
  new Error(
    `The pbkdf2 key provider "${name}" needs exactly one of passphrase and chain.`,
  );

export const invalidOpenTofuEncryptionIdentifier = (value: string) =>
  new Error(
    `"${value}" isn't a valid OpenTofu encryption type or name. Use letters, digits, underscores and dashes, starting with a letter or underscore.`,
  );

export const terraformModuleHasChildren = (pathName: string) => {
  return new Error(
    `Trying to add children to a TerraformModule at '${pathName}'. TerraformModules cannot have children, if you want to group resources or constructs in general together please use the Constructs class instead. See https://cdktn.io/docs/concepts/constructs for more details.`,
  );
};

export const dependsOnEntryNotAString = (
  elementPath: string,
  index: number,
  entry: unknown,
) =>
  new Error(
    `The dependsOn of '${elementPath}' has an entry at index ${index} that is not a string (${entry === null ? "null" : typeof entry}). dependsOn holds Terraform addresses such as "aws_s3_bucket.example"; to depend on a construct, call addDependsOn(construct) or pass it in the dependsOn of the constructor config.`,
  );

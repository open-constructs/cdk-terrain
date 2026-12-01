# A missing Terraform binary is a Usage error naming how to pick another; no new variable

Date: 2026-11-30 · Status: accepted

## Context

Issue #96: OpenTofu users in CI set `CDKTF_TERRAFORM_BINARY_NAME=tofu` or a
`terraformBinaryName` key in `cdktf.json`, neither of which the CLI reads, and
got a raw `spawn terraform ENOENT` crash. `spawnInteractive` had no `error`
listener, so `deploy` and `diff` died on an uncaught exception during
`terraform init`. Since the issue was filed, #564 added `--binary`, which yargs
`.env("CDKTF")` also reads as `CDKTF_BINARY` (undocumented), and the rule that a
project whose `targetVersions` declares only OpenTofu runs `tofu`.

## Options

| Option                                                                                                                           | Gains                                           | Costs                                                                                                                         | Evidence                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Translate ENOENT for the selected binary into a Usage error where the CLI reports failures; document `CDKTF_BINARY`** (chosen) | One message, every command; no new name to rank | Matches on `code`+`path`, so a missing working directory (which Node also reports as `spawn <bin> ENOENT`) gets the same hint | Live, 2026-11-30, PATH = node + tofu only: deploy, diff, get, convert each print one `Usage Error` line, exit 1, no stack. `CDKTF_BINARY=tofu` deploy applies. |
| Add `CDKTF_TERRAFORM_BINARY_NAME` below `TERRAFORM_BINARY_NAME`                                                                  | Accepts the name the reporter guessed           | Two `CDKTF_` variables at different ranks (`CDKTF_BINARY` sits above `TERRAFORM_BINARY_NAME`)                                 | Refuter round 1, R1: `.env("CDKTF")` at `cdktn.ts:104`                                                                                                         |
| Add `CDKTF_TERRAFORM_BINARY_NAME` as a yargs alias of `--binary`                                                                 | One line; same rank as `CDKTF_BINARY`           | A second name for an existing option; ranks above `TERRAFORM_BINARY_NAME`                                                     |                                                                                                                                                                |
| A `terraformBinaryName` key in `cdktf.json`                                                                                      | Project-level choice                            | `targetVersions` and `--binary` already cover it; #153 is reworking the config file                                           |                                                                                                                                                                |
| Preflight `terraform version` in diff/deploy/destroy/output                                                                      | Fails before any stack runs                     | A second `version` spawn per command; misses `get`, `convert`, `provider add`, which spawn through provider-schema            | Refuter round 1, R2/R3                                                                                                                                         |

## Decision

No new variable. The missing-binary case becomes a Usage error that names
`--binary`, `CDKTF_BINARY` and `TERRAFORM_BINARY_NAME`, built in one function
(`withMissingTerraformBinaryHint`, commons) and applied where failures are
reported (`reportFailure`, and `runGet`, which prints non-Usage errors itself).
`spawnInteractive` now rejects its exit code when the process cannot start, and
the deploy machine carries that error out, so the raw spawn error reaches the
translator instead of crashing. Accepted cost: a vanished working directory
reads as a missing binary.

## Would reverse this

Users keep setting `CDKTF_TERRAFORM_BINARY_NAME` after the error message names
`CDKTF_BINARY` (more reports like #96 on releases that carry this change), or a
missing working directory turns out to be a common cause of the hint.

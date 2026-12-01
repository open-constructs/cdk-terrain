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

| Option                                                                                                                           | Gains                                                                     | Costs                                                                                                                                                         | Evidence                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Translate ENOENT for the selected binary into a Usage error where the CLI reports failures; document `CDKTF_BINARY`** (chosen) | One message for every command that spawns the binary; no new name to rank | Matches on `code`+`path`, so a missing working directory or a binary whose interpreter is missing, which Node reports with the same error, gets the same hint | Live on macOS, 2026-11-30, PATH = node + tofu only: deploy, destroy, diff, output, get, convert, watch (and provider add, which also needs npm on PATH) each print one `Usage Error` line, exit 1, no stack. `CDKTF_BINARY=tofu` deploy applies. Windows only emulated (cross-spawn's `cmd.exe` path), in the pre-PR review. |
| Add `CDKTF_TERRAFORM_BINARY_NAME` below `TERRAFORM_BINARY_NAME`                                                                  | Accepts the name the reporter guessed                                     | Two `CDKTF_` variables at different ranks (`CDKTF_BINARY` sits above `TERRAFORM_BINARY_NAME`)                                                                 | Plan review: `.env("CDKTF")` at `cdktn.ts:104`                                                                                                                                                                                                                                                                               |
| Add `CDKTF_TERRAFORM_BINARY_NAME` as a yargs alias of `--binary`                                                                 | One line; same rank as `CDKTF_BINARY`                                     | A second name for an existing option; ranks above `TERRAFORM_BINARY_NAME`                                                                                     |                                                                                                                                                                                                                                                                                                                              |
| A `terraformBinaryName` key in `cdktf.json`                                                                                      | Project-level choice                                                      | `targetVersions` and `--binary` already cover it; #153 is reworking the config file                                                                           |                                                                                                                                                                                                                                                                                                                              |
| Preflight `terraform version` in diff/deploy/destroy/output                                                                      | Fails before any stack runs                                               | A second `version` spawn per command; misses `get`, `convert`, `provider add`, which spawn through provider-schema                                            | Plan review: provider-schema spawns via commons `exec`; `terraformCheck` already runs `version`                                                                                                                                                                                                                              |

## Decision

No new variable. The missing-binary case becomes a Usage error that names
`--binary`, `CDKTF_BINARY` and `TERRAFORM_BINARY_NAME`, built in one function
(`withMissingTerraformBinaryHint`, commons) and applied where failures are
reported (`reportFailure`, and `runGet`, which prints non-Usage errors itself).
`spawnInteractive` now rejects its exit code on a spawn error (syscall
`spawn <file>`, which is also how cross-spawn reports a command `cmd.exe` could
not find on Windows), and the deploy machine carries that error out, so the raw
spawn error reaches the translator instead of crashing. Accepted cost: a
vanished working directory, or a binary whose interpreter is missing, reads
as a missing binary. Left as it was: the opt-in `validateInstalledBinary` check,
which fails before any spawn with its own message that does not name the
options.

## Would reverse this

Users keep setting `CDKTF_TERRAFORM_BINARY_NAME` after the error message names
`CDKTF_BINARY` (more reports like #96 on releases that carry this change); a
missing working directory or a missing interpreter turns out to be a common
cause of the hint; or a Windows run shows `cmd.exe` exiting with something
other than 1 for an unknown command, so cross-spawn never reports ENOENT there.

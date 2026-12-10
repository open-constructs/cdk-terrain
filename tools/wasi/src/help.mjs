// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
export function help() {
  return [
    "cdktn WASI Preview 2 component",
    "",
    "There is no fixed demo stack and no bundle argument: every export",
    "below reads cdktf.json off the /workspace preopen to find a real",
    "app's own entry point (its compiled bin/*.ts entry, which calls its",
    "own app.synth()) and runs it directly from the mounted workspace,",
    "one real file at a time - see src/synthesize.mjs.",
    "",
    "Exports:",
    "  synthesize()   Runs the app's entry point. Returns a short summary",
    "                 of which stack(s) it synthesized.",
    "  list-stacks()  Runs the app's entry point, returns every stack id",
    "                 it produced, one per line.",
    "  deploy()       Runs the app's entry point, then a real",
    "                 `terraform`/`tofu` init+apply against its one",
    "                 stack's working directory, via the imported",
    "                 `terraform-executor` (see world.wit; a WASI guest",
    "                 can't exec a subprocess itself, so the host this",
    "                 component runs under is the one actually spawning",
    "                 that binary). Needs exactly one synthesized stack.",
    "  diff()         Runs a real `terraform`/`tofu` init+plan the same",
    "                 way.",
    "  destroy()      Runs a real `terraform`/`tofu` destroy the same",
    "                 way.",
    "  version()      Returns this package's version.",
    "  help()         Returns this text.",
  ].join("\n");
}

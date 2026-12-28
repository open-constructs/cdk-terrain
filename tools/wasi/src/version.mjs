// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
import pkg from "../../../package.json" with { type: "json" };

export function version() {
  return pkg.version;
}

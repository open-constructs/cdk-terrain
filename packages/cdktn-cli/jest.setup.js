/**
 * Copyright (c) HashiCorp, Inc.
 * SPDX-License-Identifier: MPL-2.0
 */

// ci-info detects CI once, on first load; "false" makes it report not-CI so the tests behave the same on a CI runner
// as locally. Tests that cover CI handling set process.env.CI themselves.
process.env.CI = 'false';

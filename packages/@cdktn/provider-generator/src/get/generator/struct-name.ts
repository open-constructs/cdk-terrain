// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { createHash } from "crypto";

/**
 * Longest struct class name the generator will emit.
 *
 * jsii-pacmak writes one file per type for Java, C# and Go, named after the
 * type, and most filesystems cap a single file name at 255 bytes
 * (`ENAMETOOLONG` otherwise). The longest file derived from a struct name is
 * Go's runtime type-check stub for its output reference:
 *
 *   `${name}OutputReference__no_checks.go`
 *
 * which adds 15 + 14 = 29 characters, so 255 - 29 = 226.
 *
 * Names at or under this limit are emitted unchanged, so every binding that
 * already builds keeps its type names.
 */
export const MAX_STRUCT_NAME_LENGTH = 226;

const HASH_LENGTH = 8;

/**
 * Returns `fullName` unchanged when it fits in `maxLength`, and otherwise a
 * shortened name that keeps `head` (the resource's class name) and as many
 * trailing PascalCase words as fit, with a hash of the full name between them:
 *
 *   `CredentialbrokerCredentialProvider` + `1a2b3c4d` + `...ClientSecretReference`
 *
 * The hash keeps paths that differ only in dropped words distinct, and it is
 * stable across runs, so a schema that does not change keeps its names.
 */
export function structClassName(
  fullName: string,
  head: string,
  maxLength = MAX_STRUCT_NAME_LENGTH,
): string {
  if (fullName.length <= maxLength) {
    return fullName;
  }

  if (!head || !fullName.startsWith(head)) {
    // Fall back to the first word so the name still starts with a letter.
    head = /^[A-Z]?[^A-Z]*/.exec(fullName)?.[0] || fullName.charAt(0);
  }
  const words = fullName.slice(head.length).split(/(?=[A-Z])/);

  const hash = createHash("sha256")
    .update(fullName)
    .digest("hex")
    .slice(0, HASH_LENGTH);

  if (head.length + hash.length > maxLength) {
    head = head.slice(0, maxLength - hash.length);
  }

  const budget = maxLength - head.length - hash.length;
  let tail = "";
  for (let i = words.length - 1; i >= 0; i--) {
    if (tail.length + words[i].length > budget) break;
    tail = words[i] + tail;
  }

  // The last word alone is longer than the budget: keep its end.
  if (tail === "" && budget > 0) {
    const last = words[words.length - 1].slice(-budget);
    tail = last.charAt(0).toUpperCase() + last.slice(1);
  }

  return `${head}${hash}${tail}`;
}

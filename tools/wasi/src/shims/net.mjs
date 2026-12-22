// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// Pure string checks for `net.isIPv4`, which `terraconstructs` calls.
// This avoids a `wasi:sockets` import.
const IPV4_PATTERN = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function isIPv4(input) {
  const match = IPV4_PATTERN.exec(input);
  return (
    match !== null && match.slice(1).every((octet) => Number(octet) <= 255)
  );
}

export function isIPv6(input) {
  return /^[0-9a-fA-F:]+$/.test(input) && input.includes(":");
}

export function isIP(input) {
  if (isIPv4(input)) return 4;
  if (isIPv6(input)) return 6;
  return 0;
}

export default { isIPv4, isIPv6, isIP };

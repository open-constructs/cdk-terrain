// Copyright (c) HashiCorp, Inc.
// SPDX-License-Identifier: MPL-2.0
// `node:net`'s only use by a real construct-library app bundled here is
// `terraconstructs`' own `lib/aws/compute/vpn.js`, pulled in unconditionally
// by that package's `compute/index.js` barrel (see src/synthesize.mjs's
// `require("cdktn/lib/errors")` comment for the same "barrel reaches
// further than the app actually uses" shape) - just `net.isIPv4(props.ip)`,
// a pure, synchronous string check, not real socket I/O. This component has
// no shim/WIT import for `wasi:sockets` (nothing here makes real network
// connections outside `wasi:http`, which is unrelated), so letting jco
// auto-wire that just to satisfy this one validation call isn't worth it -
// a plain regex-based stand-in covers it.
const IPV4_PATTERN = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function isIPv4(input) {
  const match = IPV4_PATTERN.exec(input);
  return (
    match !== null && match.slice(1).every((octet) => Number(octet) <= 255)
  );
}

// Not known to be reached by anything bundled here today, but cheap to
// provide alongside isIPv4 in case that changes.
export function isIPv6(input) {
  return /^[0-9a-fA-F:]+$/.test(input) && input.includes(":");
}

export function isIP(input) {
  if (isIPv4(input)) return 4;
  if (isIPv6(input)) return 6;
  return 0;
}

export default { isIPv4, isIPv6, isIP };

// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import * as path from "path";
import { CodeMaker } from "codemaker";
import { TerraformProviderGenerator } from "../../generator/provider-generator";
import {
  MAX_STRUCT_NAME_LENGTH,
  structClassName,
} from "../../generator/struct-name";
import { createTmpHelper } from "../util";

const tmp = createTmpHelper();

describe("structClassName", () => {
  test("returns names within the limit unchanged", () => {
    expect(structClassName("WidgetSettingsItem", "Widget", 30)).toBe(
      "WidgetSettingsItem",
    );
    expect(structClassName("WidgetSettings", "Widget", 14)).toBe(
      "WidgetSettings",
    );
  });

  test("keeps the head and trailing words around a hash", () => {
    const name = structClassName(
      "WidgetAlphaConfigurationRequesterClientSecret",
      "Widget",
      40,
    );
    expect(name).toMatch(/^Widget[0-9a-f]{8}RequesterClientSecret$/);
    expect(name.length).toBeLessThanOrEqual(40);
  });

  test("is stable and tells apart names that differ only in dropped words", () => {
    const alpha = "WidgetAlphaConfigurationRequesterSecret";
    const beta = "WidgetBetaConfigurationRequesterSecret";
    expect(structClassName(alpha, "Widget", 30)).toBe(
      structClassName(alpha, "Widget", 30),
    );
    expect(structClassName(alpha, "Widget", 30)).not.toBe(
      structClassName(beta, "Widget", 30),
    );
  });

  test("keeps the end of a last word that is too long on its own", () => {
    const name = structClassName(
      "WidgetParentAveryveryverylonginnermostsegment",
      "Widget",
      30,
    );
    // 30 - "Widget" - hash leaves 16 characters, upper-cased at the start.
    expect(name).toMatch(/^Widget[0-9a-f]{8}Innermostsegment$/);
    expect(name.length).toBe(30);
  });

  test("truncates an oversized head", () => {
    const name = structClassName(`${"A".repeat(50)}Tail`, "A".repeat(50), 20);
    expect(name).toMatch(/^A{12}[0-9a-f]{8}$/);
  });

  test("falls back to the first word when the head does not match", () => {
    const name = structClassName(
      "WidgetAlphaConfigurationRequesterClientSecret",
      "Gadget",
      40,
    );
    expect(name).toMatch(/^Widget[0-9a-f]{8}RequesterClientSecret$/);
  });
});

// Six levels of nested blocks whose names add up to well over
// MAX_STRUCT_NAME_LENGTH, with two sibling branches that differ only in a
// middle segment (like awscc_credentialbroker_credential_provider's vendors).
function deepSchema() {
  const leaf = {
    nesting_mode: "list",
    block: {
      attributes: {
        secret_arn: { type: "string", optional: true },
      },
    },
  };
  const level = (child: string, block: unknown) => ({
    nesting_mode: "single",
    block: { block_types: { [child]: block } },
  });
  const branch = level(
    "on_behalf_of_token_exchange_configuration_settings",
    level(
      "token_exchange_requester_client_authentication_configuration",
      level("client_secret_reference_with_an_especially_long_name", leaf),
    ),
  );
  return {
    format_version: "1.0",
    provider_schemas: {
      "registry.terraform.io/hashicorp/longnames": {
        resource_schemas: {
          longnames_credential_provider: {
            version: 0,
            block: {
              attributes: { name: { type: "string", optional: true } },
              block_types: {
                provider_configuration_input_settings: {
                  nesting_mode: "single",
                  block: {
                    block_types: {
                      vendor_alpha_configuration_input_settings: branch,
                      vendor_bravo_configuration_input_settings: branch,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}

test("shortens struct names that would overflow a 255-byte file name", async () => {
  const code = new CodeMaker();
  const workdir = tmp("long-struct-names.test");
  new TerraformProviderGenerator(code, deepSchema() as any).generateAll();
  await code.save(workdir);

  const dir = path.join(workdir, "providers/longnames/credential-provider");
  const sources = fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith(".ts"))
    .map((f) => fs.readFileSync(path.join(dir, String(f)), "utf-8"))
    .join("\n");
  const exported = [
    ...sources.matchAll(/export (?:class|interface) (\w+)/g),
  ].map((m) => m[1]);

  // Every exported type, including the OutputReference/List classes derived
  // from a struct, fits in a file name with Go's "__no_checks.go" suffix.
  for (const name of exported) {
    expect(name.length + "__no_checks.go".length).toBeLessThanOrEqual(255);
  }
  expect(Math.max(...exported.map((n) => n.length))).toBeLessThanOrEqual(
    MAX_STRUCT_NAME_LENGTH + "OutputReference".length,
  );

  // Short paths keep their usual names.
  expect(exported).toContain(
    "CredentialProviderProviderConfigurationInputSettings",
  );
  expect(exported).toContain(
    "CredentialProviderProviderConfigurationInputSettingsVendorAlphaConfigurationInputSettings",
  );

  // The two vendor branches get distinct shortened names that keep the
  // resource name and the innermost segments.
  const shortened = exported.filter((n) =>
    /^CredentialProvider[0-9a-f]{8}.*ClientSecretReferenceWithAnEspeciallyLongName$/.test(
      n,
    ),
  );
  expect(new Set(shortened).size).toBe(2);
});

test("a name collision at the length limit stays within it", async () => {
  // "CredentialProvider" + 203 + "LeafX" = 226; leaf_x and leaf__x both
  // normalize to LeafX, so the second needs a discriminator.
  const leaf = {
    nesting_mode: "list",
    block: { attributes: { value: { type: "string", optional: true } } },
  };
  const spec = {
    format_version: "1.0",
    provider_schemas: {
      "registry.terraform.io/hashicorp/longnames": {
        resource_schemas: {
          longnames_credential_provider: {
            version: 0,
            block: {
              block_types: {
                ["p".repeat(203)]: {
                  nesting_mode: "single",
                  block: { block_types: { leaf_x: leaf, leaf__x: leaf } },
                },
              },
            },
          },
        },
      },
    },
  };
  const code = new CodeMaker();
  const workdir = tmp("long-struct-names-collision.test");
  new TerraformProviderGenerator(code, spec as any).generateAll();
  await code.save(workdir);

  const dir = path.join(workdir, "providers/longnames/credential-provider");
  const sources = fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith(".ts"))
    .map((f) => fs.readFileSync(path.join(dir, String(f)), "utf-8"))
    .join("\n");
  const structs = [...sources.matchAll(/export interface (\w+LeafX\w*)/g)].map(
    (m) => m[1],
  );

  expect(structs[0]).toHaveLength(MAX_STRUCT_NAME_LENGTH);
  expect(new Set(structs).size).toBe(2);
  for (const name of structs) {
    expect(name.length).toBeLessThanOrEqual(MAX_STRUCT_NAME_LENGTH);
  }
});

test("names within the cap keep main's single-A collision suffix", async () => {
  // bar_baz and bar__baz both give FooBarBaz, so the second is FooBarBazA.
  // foo_bar's baz gives FooBarBaz too: main reuses FooBarBazA (a different
  // module), and that published name must not become FooBarBazAA.
  const block = {
    nesting_mode: "list",
    block: { attributes: { value: { type: "string", optional: true } } },
  };
  const spec = {
    format_version: "1.0",
    provider_schemas: {
      "registry.terraform.io/hashicorp/longnames": {
        resource_schemas: {
          longnames_foo: {
            version: 0,
            block: { block_types: { bar_baz: block, bar__baz: block } },
          },
          longnames_foo_bar: {
            version: 0,
            block: { block_types: { baz: block } },
          },
        },
      },
    },
  };
  const code = new CodeMaker();
  const workdir = tmp("long-struct-names-suffix.test");
  new TerraformProviderGenerator(code, spec as any).generateAll();
  await code.save(workdir);

  const output = fs.readFileSync(
    path.join(workdir, "providers/longnames/foo-bar/index.ts"),
    "utf-8",
  );
  expect(output).toContain("export interface FooBarBazA ");
});

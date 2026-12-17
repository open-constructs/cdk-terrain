// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import * as path from "path";

const HEADER = "# cdktn struct registry v1";
const NAME = /^[A-Za-z_$][\w$]*$/;

/**
 * The structs that own List/OutputReference classes under struct dedup. Kept
 * across provider releases so a struct never loses its classes while it
 * exists; only grows. Line 1 is HEADER and the provider address, then one
 * struct name per line.
 */
export class StructRegistry {
  /** A missing file is an empty registry: the first run seeds it. */
  public static load(file: string): StructRegistry {
    if (!fs.existsSync(file)) return new StructRegistry(file, []);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    const provider = lines[0].startsWith(`${HEADER} `)
      ? lines[0].slice(HEADER.length + 1)
      : "";
    if (!provider || /\s/.test(provider)) {
      throw new Error(
        `${file}: unsupported struct registry, expected "${HEADER} <provider address>" on line 1`,
      );
    }
    const names = lines.slice(1);
    names.forEach((name, i) => {
      if (name !== "" && !NAME.test(name)) {
        throw new Error(
          `${file}:${i + 2}: not a struct name: ${JSON.stringify(name)}`,
        );
      }
    });
    return new StructRegistry(
      file,
      names.filter((name) => name !== ""),
      provider,
    );
  }

  private readonly owners: Set<string>;

  private constructor(
    public readonly file: string,
    names: string[],
    private provider?: string,
  ) {
    this.owners = new Set(names);
  }

  /** Binds a new registry to `fqpn`; rejects one kept for another provider. */
  public claim(fqpn: string): void {
    if (this.provider === undefined) this.provider = fqpn;
    if (this.provider !== fqpn) {
      throw new Error(
        `${this.file} is the struct registry for ${this.provider}, not ${fqpn}`,
      );
    }
  }

  public has(name: string): boolean {
    return this.owners.has(name);
  }

  public add(name: string): void {
    this.owners.add(name);
  }

  /**
   * Writes the file sorted by code unit, only if it changed and a provider was
   * generated. Replaces it by rename, so an interrupted write never leaves it
   * truncated.
   */
  public save(): void {
    if (this.provider === undefined) return;
    const names = [...this.owners].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const text = [`${HEADER} ${this.provider}`, ...names].join("\n") + "\n";
    if (fs.existsSync(this.file) && fs.readFileSync(this.file, "utf8") === text)
      return;
    const tmp = path.join(
      path.dirname(this.file),
      `.${path.basename(this.file)}.${process.pid}.tmp`,
    );
    try {
      fs.writeFileSync(tmp, text);
      fs.renameSync(tmp, this.file);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }
}

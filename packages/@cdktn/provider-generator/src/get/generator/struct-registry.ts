// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import * as fs from "fs";
import * as path from "path";

const HEADER = "# cdktn struct registry v1";
const NAME = /^[A-Za-z_$][\w$]*$/;

/**
 * The structs that own List/OutputReference classes and mappers under struct
 * dedup. Kept across provider releases so a struct never loses its classes
 * while it exists; only grows. One struct name per line, after HEADER.
 */
export class StructRegistry {
  /** A missing file is an empty registry: the first run seeds it. */
  public static load(file: string): StructRegistry {
    if (!fs.existsSync(file)) return new StructRegistry(file, []);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    if (lines[0] !== HEADER) {
      throw new Error(
        `${file}: unsupported struct registry, expected "${HEADER}" on line 1`,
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
    );
  }

  private readonly owners: Set<string>;

  private constructor(
    public readonly file: string,
    names: string[],
  ) {
    this.owners = new Set(names);
  }

  public has(name: string): boolean {
    return this.owners.has(name);
  }

  public add(name: string): void {
    this.owners.add(name);
  }

  /**
   * Writes the file sorted by code unit, only if it changed. Replaces it by
   * rename, so an interrupted write never leaves it truncated.
   */
  public save(): void {
    const names = [...this.owners].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const text = [HEADER, ...names].join("\n") + "\n";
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

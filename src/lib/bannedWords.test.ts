import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Wording the project never uses in UI, docs or code comments. The terms are stored split so
 * this file does not match its own scan (CI runs the same grep over src and the docs).
 */
const BANNED = [
  ["diag", "nose"],
  ["AI ", "doctor"],
  ["FDA[- ]", "approved"],
  ["HIPAA[- ]", "compliant"],
].map(([a, b]) => new RegExp(`${a}${b}`, "i"));

const ROOT = process.cwd();
const DOCS = ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CHANGELOG.md", "AGENTS.md"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("banned wording", () => {
  const files = [...walk(join(ROOT, "src")), ...DOCS.map((d) => join(ROOT, d))];

  it("scans a meaningful number of files", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it.each(BANNED.map((re) => [re.source, re] as const))("never uses %s", (_name, re) => {
    const hits = files.filter((f) => re.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("never uses colour blends in src", () => {
    const re = new RegExp(["grad", "ient"].join(""), "i");
    const hits = walk(join(ROOT, "src")).filter((f) => re.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});

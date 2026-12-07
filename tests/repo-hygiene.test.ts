import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

type PackageJson = {
  dependencies?: Record<string, string>;
};

const ROOT = resolve(import.meta.dirname, "..");

describe("repository hygiene", () => {
  it("pins @tounsoo/todae to an exact npm version without semver ranges or workspace links", () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")) as PackageJson;
    const todaeSpec = pkg.dependencies?.["@tounsoo/todae"];
    expect(todaeSpec).toBeDefined();
    expect(todaeSpec).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("pins @biomejs/biome to an exact version in devDependencies", () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")) as PackageJson & {
      devDependencies?: Record<string, string>;
    };
    const biomeSpec = pkg.devDependencies?.["@biomejs/biome"];
    expect(biomeSpec).toBeDefined();
    expect(biomeSpec).toMatch(/^\d+\.\d+\.\d+$/);
  });
});

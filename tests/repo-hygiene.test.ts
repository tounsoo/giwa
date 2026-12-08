import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const ROOT = resolve(import.meta.dirname, "..");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPackageJson(): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
  if (!isRecord(parsed)) {
    throw new Error("Expected package.json root to be a JSON object");
  }
  return parsed;
}

function assertExactPin(
  sectionName: "dependencies" | "devDependencies",
  packageName: string,
): void {
  const pkg = readPackageJson();
  const section = pkg[sectionName];
  expect(isRecord(section)).toBe(true);
  if (!isRecord(section)) return;

  const spec = section[packageName];
  expect(typeof spec).toBe("string");
  expect(spec).toMatch(/^\d+\.\d+\.\d+$/);
}

describe("repository hygiene", () => {
  it("pins @tounsoo/todae to an exact npm version without semver ranges or workspace links", () => {
    assertExactPin("dependencies", "@tounsoo/todae");
  });

  it("pins @biomejs/biome to an exact version in devDependencies", () => {
    assertExactPin("devDependencies", "@biomejs/biome");
  });
});

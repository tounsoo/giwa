import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { GIWA_PACKAGE_NAME, GIWA_VERSION } from "../src/index";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

describe("@tounsoo/giwa P0 scaffold", () => {
  it("matches package.json name and version", () => {
    const raw: unknown = JSON.parse(
      readFileSync(resolve(import.meta.dirname, "..", "package.json"), "utf8"),
    );
    expect(isRecord(raw)).toBe(true);
    if (!isRecord(raw)) return;

    expect(GIWA_PACKAGE_NAME).toBe(raw["name"]);
    expect(GIWA_VERSION).toBe(raw["version"]);
  });
});

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { buildCompanyTokens, contrastResults, resolveEntries } from "@tounsoo/todae/tokens-builder";
import { describe, expect, it } from "vite-plus/test";

const ROOT = resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

describe("Giwa token layer", () => {
  it("passes todae-tokens build --check and APCA light/dark contrast checks", async () => {
    const result = await buildCompanyTokens({
      resolver: resolve(ROOT, "tokens/resolver.json"),
    });
    expect(result.css).toContain("--todae-giwa-layout-page");
    expect(result.overrideTypes).toContain("'giwa.layout.page': 'dimension'");

    const todaeTokensDir = dirname(require.resolve("@tounsoo/todae/tokens.json"));
    const entries = await resolveEntries(todaeTokensDir);
    const pairs = contrastResults(entries);
    expect(pairs.length).toBeGreaterThan(0);
    for (const pair of pairs) {
      expect(pair.lc).toBeGreaterThanOrEqual(pair.min);
    }

    execFileSync("pnpm", ["exec", "vp", "run", "tokens:check"], {
      cwd: ROOT,
      stdio: "pipe",
    });
  });

  it("documents every giwa.* token with a non-empty $description in tokens.catalog.json", () => {
    const raw: unknown = JSON.parse(
      readFileSync(resolve(ROOT, "tokens/generated/tokens.catalog.json"), "utf8"),
    );
    expect(isRecord(raw)).toBe(true);
    if (!isRecord(raw)) return;

    const tokens = raw["tokens"];
    expect(Array.isArray(tokens)).toBe(true);
    if (!Array.isArray(tokens)) return;

    const giwaTokens = tokens.filter(
      (entry): entry is Record<string, unknown> =>
        isRecord(entry) && typeof entry["path"] === "string" && entry["path"].startsWith("giwa."),
    );

    expect(giwaTokens.length).toBe(19);
    for (const token of giwaTokens) {
      expect(typeof token["description"]).toBe("string");
      expect(String(token["description"]).trim().length).toBeGreaterThan(0);
      expect(String(token["cssVar"])).toMatch(/^--todae-giwa-/);
    }
  });

  it("ships self-contained CSS layers with zero raw literals or !important in src/styles/giwa.css and dist outputs", () => {
    const stylesCssPath = resolve(ROOT, "src/styles/giwa.css");
    expect(existsSync(stylesCssPath)).toBe(true);
    const stylesCss = readFileSync(stylesCssPath, "utf8");

    expect(stylesCss).toContain("@layer reset, todae, giwa, app;");
    expect(stylesCss).toContain("@layer giwa");
    expect(stylesCss).not.toContain("!important");
    expect(stylesCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(stylesCss).not.toMatch(/\btransition:\s*all\b/);

    const distTokensPath = resolve(ROOT, "dist/tokens.css");
    const distStylesPath = resolve(ROOT, "dist/styles.css");
    if (existsSync(distTokensPath) && existsSync(distStylesPath)) {
      const distTokens = readFileSync(distTokensPath, "utf8");
      const distStyles = readFileSync(distStylesPath, "utf8");
      expect(distTokens).toContain("@layer reset, todae, giwa, app;");
      expect(distTokens).toContain("--todae-giwa-layout-page");
      expect(distStyles).toContain("@layer giwa");
    }
  });
});

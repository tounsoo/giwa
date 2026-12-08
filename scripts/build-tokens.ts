import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { buildCompanyTokens } from "@tounsoo/todae/tokens-builder";

const ROOT = resolve(import.meta.dirname, "..");
const RESOLVER_PATH = resolve(ROOT, "tokens/resolver.json");
const CSS_PATH = resolve(ROOT, "tokens/generated/todae-theme.css");
const CATALOG_PATH = resolve(ROOT, "tokens/generated/tokens.catalog.json");
const TYPES_PATH = resolve(ROOT, "tokens/generated/todae-theme.types.ts");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Rewrites `todae-tokens` company declarations (`--todae-giwa-*`) to `--giwa-*`
 * while keeping `--_todae-giwa-*` inside each `var(--_giwa-*, var(--_todae-giwa-*, ...))`
 * fallback chain so `ThemeProvider` runtime overrides keep working.
 */
export function rewriteGiwaCssPrefix(rawCss: string): string {
  const withDualFallback = rawCss.replace(
    /^([ \t]*)--todae-giwa-([a-z0-9-]+):\s*var\(--_todae-giwa-\2,\s*([^;]+)\);/gm,
    "$1--giwa-$2: var(--_giwa-$2, var(--_todae-giwa-$2, $3));",
  );
  return withDualFallback.replace(/(?<![a-zA-Z0-9_-])--todae-giwa-([a-z0-9-]+)/g, "--giwa-$1");
}

export function rewriteGiwaCatalog(rawJson: string): string {
  const parsed: unknown = JSON.parse(rawJson);
  if (!isRecord(parsed) || !Array.isArray(parsed["tokens"])) {
    throw new Error("Expected tokens array in todae-tokens catalog JSON");
  }
  const tokens = parsed["tokens"].map((entry) => {
    if (!isRecord(entry)) return entry;
    const tokenPath = entry["path"];
    const cssVar = entry["cssVar"];
    const cssValue = entry["cssValue"];
    const nextCssValue =
      typeof cssValue === "string"
        ? cssValue.replace(/(?<![a-zA-Z0-9_-])--todae-giwa-([a-z0-9-]+)/g, "--giwa-$1")
        : cssValue;
    if (
      typeof tokenPath === "string" &&
      tokenPath.startsWith("giwa.") &&
      typeof cssVar === "string"
    ) {
      return {
        ...entry,
        cssVar: cssVar.replace(/^--todae-giwa-/, "--giwa-"),
        cssValue: nextCssValue,
      };
    }
    if (nextCssValue !== cssValue) {
      return {
        ...entry,
        cssValue: nextCssValue,
      };
    }
    return entry;
  });
  return `${JSON.stringify({ ...parsed, tokens }, null, 2)}\n`;
}

export async function generateGiwaTokens(): Promise<{
  css: string;
  json: string;
  overrideTypes: string;
}> {
  const built = await buildCompanyTokens({ resolver: RESOLVER_PATH });
  return {
    css: rewriteGiwaCssPrefix(built.css),
    json: rewriteGiwaCatalog(built.json),
    overrideTypes: built.overrideTypes,
  };
}

async function main(): Promise<void> {
  const isCheck = process.argv.includes("--check");
  const outputs = await generateGiwaTokens();
  const targets: ReadonlyArray<readonly [string, string]> = [
    [CSS_PATH, outputs.css],
    [CATALOG_PATH, outputs.json],
    [TYPES_PATH, outputs.overrideTypes],
  ];

  if (isCheck) {
    const issues: string[] = [];
    for (const [filePath, expected] of targets) {
      if (!existsSync(filePath)) {
        issues.push(`Missing generated token artifact: ${filePath}`);
        continue;
      }
      const actual = readFileSync(filePath, "utf8");
      if (actual !== expected) {
        issues.push(`Drifted generated token artifact: ${filePath}`);
      }
    }
    if (issues.length > 0) {
      console.error(`${issues.join("\n")}\nRun: pnpm exec vp run tokens:build`);
      process.exitCode = 1;
      return;
    }
    console.log("tokens:check OK (--giwa-* prefix + APCA light/dark contrast validated)");
    return;
  }

  for (const [filePath, content] of targets) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content, "utf8");
  }
  console.log("Wrote tokens/generated/{todae-theme.css,tokens.catalog.json,todae-theme.types.ts}");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}

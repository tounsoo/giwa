import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import {
  apcaContrast,
  buildCompanyTokens,
  contrastResults,
  oklchToSrgb,
  resolveEntries,
} from "@tounsoo/todae/tokens-builder";
import { describe, expect, it } from "vite-plus/test";
import { generateGiwaTokens } from "../scripts/build-tokens";
import { lintCssSource } from "../src/lint/core/css-rules";
import { isRecord } from "./helpers";

const ROOT = resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);

describe("Giwa token layer", () => {
  it("builds --giwa-* CSS custom properties, brand accent, Phase 1 radii/shadows/chrome/tracking, and passes APCA light/dark contrast checks", async () => {
    const companyResult = await buildCompanyTokens({
      resolver: resolve(ROOT, "tokens/resolver.json"),
    });
    expect(companyResult.overrideTypes).toContain("'giwa.layout.page': 'dimension'");
    expect(companyResult.overrideTypes).toContain("'giwa.brand.accent': 'color'");
    expect(companyResult.overrideTypes).toContain("'giwa.brand.font-sans': 'fontFamily'");
    expect(companyResult.overrideTypes).toContain("'giwa.radius.lg': 'dimension'");
    expect(companyResult.overrideTypes).toContain("'giwa.shadow.raised': 'shadow'");
    expect(companyResult.overrideTypes).toContain("'giwa.surface.chrome': 'color'");
    expect(companyResult.overrideTypes).toContain("'giwa.type.display.tracking': 'dimension'");
    expect(companyResult.overrideTypes).toContain("'color.giwa.600': 'color'");
    expect(companyResult.overrideTypes).toContain("'font.family.sans': 'fontFamily'");

    const giwaBuilt = await generateGiwaTokens();
    expect(giwaBuilt.css).toContain("--giwa-layout-page");
    expect(giwaBuilt.css).toContain("--giwa-brand-accent");
    expect(giwaBuilt.css).toContain("--giwa-brand-font-sans");
    expect(giwaBuilt.css).toContain("--giwa-brand-font-mono");
    expect(giwaBuilt.css).toContain("--giwa-radius-sm");
    expect(giwaBuilt.css).toContain("--giwa-radius-md");
    expect(giwaBuilt.css).toContain("--giwa-radius-lg");
    expect(giwaBuilt.css).toContain("--giwa-radius-full");
    expect(giwaBuilt.css).toContain("--giwa-shadow-control");
    expect(giwaBuilt.css).toContain("--giwa-shadow-raised");
    expect(giwaBuilt.css).toContain("--giwa-shadow-floating");
    expect(giwaBuilt.css).toContain("--giwa-shadow-overlay");
    expect(giwaBuilt.css).toContain("--giwa-surface-chrome");
    expect(giwaBuilt.css).toContain("--giwa-surface-chrome-solid");
    expect(giwaBuilt.css).toContain("--giwa-surface-chrome-border");
    expect(giwaBuilt.css).toContain("--giwa-surface-chrome-blur");
    expect(giwaBuilt.css).toContain("--giwa-surface-chrome-saturate");
    expect(giwaBuilt.css).toContain("--giwa-type-display-tracking");
    expect(giwaBuilt.css).toContain("--giwa-type-headline-tracking");
    expect(giwaBuilt.css).toContain("--giwa-type-body-tracking");
    expect(giwaBuilt.css).toContain("--giwa-type-caption-tracking");
    expect(giwaBuilt.css).toContain("--todae-radius-sm: 0.5rem");
    expect(giwaBuilt.css).toContain("--todae-radius-md: 0.75rem");
    expect(giwaBuilt.css).toContain("--todae-radius-lg: 1rem");
    expect(giwaBuilt.css).toContain("--todae-font-leading-display: 1.08");
    expect(giwaBuilt.css).toContain("--todae-font-leading-headline: 1.16");
    expect(giwaBuilt.css).toContain("--todae-card-shadow");
    expect(giwaBuilt.css).toContain("--todae-popover-shadow");
    expect(giwaBuilt.css).toContain("--todae-dialog-shadow");
    expect(giwaBuilt.css).toContain("--todae-drawer-shadow");
    expect(giwaBuilt.css).toContain("--todae-sheet-shadow");
    expect(giwaBuilt.css).toContain("--todae-toast-shadow");
    expect(giwaBuilt.css).toContain("--todae-tooltip-shadow");
    expect(giwaBuilt.css).toContain("--todae-button-primary-shadow");
    expect(giwaBuilt.css).toContain("--todae-button-secondary-shadow");
    expect(giwaBuilt.css).toContain(
      "--todae-button-secondary-border-default: var(--_todae-button-secondary-border-default, var(--todae-color-border-default))",
    );
    expect(giwaBuilt.css).toContain(
      "--todae-button-secondary-border-disabled: var(--_todae-button-secondary-border-disabled, var(--todae-color-border-subtle))",
    );
    expect(giwaBuilt.css).toContain("--todae-button-critical-shadow");
    expect(giwaBuilt.css).toContain("--todae-motion-duration-fast: 140ms");
    expect(giwaBuilt.css).toContain("--todae-motion-duration-slower: 290ms");
    expect(giwaBuilt.css).toContain("--todae-motion-easing-enter: cubic-bezier(0.22, 1, 0.36, 1)");
    expect(giwaBuilt.css).toContain("--todae-motion-easing-exit: cubic-bezier(0.23, 1, 0.32, 1)");
    expect(giwaBuilt.css).toContain("--giwa-motion-duration-fast");
    expect(giwaBuilt.css).toContain("--giwa-motion-duration-normal");
    expect(giwaBuilt.css).toContain("--giwa-motion-duration-moderate");
    expect(giwaBuilt.css).toContain("--giwa-motion-duration-reduced");
    expect(giwaBuilt.css).toContain("--giwa-motion-easing-enter");
    expect(giwaBuilt.css).toContain("--giwa-motion-easing-exit");
    expect(giwaBuilt.css).toContain("--giwa-motion-press-scale");
    expect(giwaBuilt.css).toContain("--todae-button-base-motion-press-scale");
    expect(giwaBuilt.css).toContain("--todae-control-motion-extended-duration");
    expect(giwaBuilt.css).toContain("--todae-tooltip-motion-offset");
    expect(giwaBuilt.css).toContain(
      "--todae-tooltip-motion-scale: var(--_todae-tooltip-motion-scale, 0.96)",
    );
    expect(giwaBuilt.css).toContain(
      "--todae-togglegroup-motion-duration: var(--_todae-togglegroup-motion-duration, var(--todae-motion-duration-normal))",
    );
    expect(giwaBuilt.css).toContain(
      "--todae-togglegroup-motion-easing: var(--_todae-togglegroup-motion-easing, var(--todae-motion-easing-enter))",
    );
    expect(giwaBuilt.css).toContain('[data-motion="standard"]');
    expect(giwaBuilt.css).toContain("--_todae-dialog-motion-easing-enter: linear(");
    expect(giwaBuilt.css).toContain("--_todae-popover-motion-easing-enter: linear(");
    expect(giwaBuilt.css).toContain("@supports not (transition-timing-function: linear(0, 1))");
    expect(giwaBuilt.css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(giwaBuilt.css).not.toContain("cubic-bezier(0.4, 0, 1, 1)");
    expect(giwaBuilt.css).not.toContain("cubic-bezier(0.32, 0, 0.67, 0)");
    expect(giwaBuilt.css).not.toContain("--todae-field-border-");
    expect(giwaBuilt.css).toContain("--todae-table-header-border");
    expect(giwaBuilt.css).toContain("--todae-table-header-font-text-transform");
    expect(giwaBuilt.css).toContain("uppercase");
    expect(giwaBuilt.css).toContain("--todae-alert-info-border");
    expect(giwaBuilt.css).toContain("--todae-splitter-handle-color-default");
    expect(giwaBuilt.css).toContain("--_giwa-layout-page");
    expect(giwaBuilt.css).toContain("--_todae-giwa-layout-page");
    expect(giwaBuilt.css).toContain("--todae-color-giwa-600: oklch(0.47 0.118 162)");
    expect(giwaBuilt.css).toContain("--giwa-surface-rail");
    expect(giwaBuilt.css).toContain("--todae-button-primary-border-default");
    expect(giwaBuilt.css).toContain("--todae-button-primary-border-focus");
    expect(giwaBuilt.css).toContain("--todae-button-critical-border-default");
    expect(giwaBuilt.css).toContain("--todae-button-critical-border-focus");
    expect(giwaBuilt.css).toContain('"IBM Plex Sans", "IBM Plex Sans KR"');
    expect(giwaBuilt.css).toContain('"IBM Plex Mono"');
    expect(giwaBuilt.css).not.toMatch(/^[\t ]*--todae-giwa-/m);

    // Explicitly assert APCA contrast for Ceramic Slate × Celadon (hue 162) light & dark pairs
    const white = oklchToSrgb({ l: 1, c: 0, h: 0 });
    const lightCanvas = oklchToSrgb({ l: 0.962, c: 0.005, h: 188 });
    const darkCanvas = oklchToSrgb({ l: 0.135, c: 0.007, h: 190 });
    const lightAccent = oklchToSrgb({ l: 0.47, c: 0.118, h: 162 });
    const lightAccentHover = oklchToSrgb({ l: 0.41, c: 0.108, h: 162 });
    const lightAccentActive = oklchToSrgb({ l: 0.35, c: 0.095, h: 162 });
    const darkAccent = oklchToSrgb({ l: 0.83, c: 0.132, h: 162 });
    const darkAccentHover = oklchToSrgb({ l: 0.865, c: 0.118, h: 162 });
    const darkAccentActive = oklchToSrgb({ l: 0.895, c: 0.098, h: 162 });

    expect(Math.abs(apcaContrast(white, lightAccent))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(white, lightAccentHover))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(white, lightAccentActive))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(lightAccent, lightCanvas))).toBeGreaterThanOrEqual(45);
    expect(Math.abs(apcaContrast(darkCanvas, darkAccent))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(darkCanvas, darkAccentHover))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(darkCanvas, darkAccentActive))).toBeGreaterThanOrEqual(60);
    expect(Math.abs(apcaContrast(darkAccent, darkCanvas))).toBeGreaterThanOrEqual(45);

    const todaeTokensDir = dirname(require.resolve("@tounsoo/todae/tokens.json"));
    const entries = await resolveEntries(todaeTokensDir);
    const pairs = contrastResults(entries);
    expect(pairs.length).toBeGreaterThanOrEqual(186);
    for (const pair of pairs) {
      expect(pair.lc).toBeGreaterThanOrEqual(pair.min);
    }

    // buildCompanyTokens & tokens:check validate all merged Giwa+Todae APCA light/dark pairs
    execFileSync("pnpm", ["exec", "vp", "run", "tokens:check"], {
      cwd: ROOT,
      stdio: "pipe",
    });
  });

  it("documents every giwa.* and brand token with a non-empty $description and --giwa-* cssVar in tokens.catalog.json", () => {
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

    expect(giwaTokens.length).toBe(54);
    for (const token of giwaTokens) {
      expect(typeof token["description"]).toBe("string");
      expect(String(token["description"]).trim().length).toBeGreaterThan(0);
      expect(String(token["cssVar"])).toMatch(/^--giwa-/);
    }

    const brandPaletteTokens = tokens.filter(
      (entry): entry is Record<string, unknown> =>
        isRecord(entry) &&
        typeof entry["path"] === "string" &&
        entry["path"].startsWith("color.giwa."),
    );
    expect(brandPaletteTokens.length).toBe(11);
    for (const token of brandPaletteTokens) {
      expect(String(token["description"]).trim().length).toBeGreaterThan(0);
    }
  });

  it("ships self-contained CSS layers with zero raw literals, zero lint diagnostics, zero !important, and Phase 1–2 stability & motion rules", () => {
    const stylesCssPath = resolve(ROOT, "src/styles/giwa.css");
    expect(existsSync(stylesCssPath)).toBe(true);
    const stylesCss = readFileSync(stylesCssPath, "utf8");

    expect(lintCssSource(stylesCss, "src/styles/giwa.css")).toEqual([]);
    expect(stylesCss).toContain("@layer reset, todae, giwa, app;");
    expect(stylesCss).toContain("@layer giwa");
    expect(stylesCss).not.toContain("!important");
    expect(stylesCss).not.toContain("--todae-giwa-");
    expect(stylesCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(stylesCss).not.toMatch(/\btransition:\s*all\b/);
    expect(stylesCss).not.toMatch(/(?<![\w-])ease-in(?![\w-])/);
    expect(stylesCss).toContain("scrollbar-gutter: stable");
    expect(stylesCss).toContain("touch-action: manipulation");
    expect(stylesCss).toContain('input:not([type="range"])');
    expect(stylesCss).toContain('[role="menuitemcheckbox"]');
    expect(stylesCss).toContain('[role="switch"]');
    expect(stylesCss).toContain("-webkit-tap-highlight-color: transparent");
    expect(stylesCss).toContain("@media (hover: hover) and (pointer: fine)");
    expect(stylesCss).toContain("@media (prefers-reduced-transparency: reduce)");
    expect(stylesCss).toContain("@media (prefers-contrast: more)");
    expect(stylesCss).toContain("@media (prefers-reduced-motion: reduce)");
    expect(stylesCss).toContain("--todae-dialog-motion-duration-enter: 0ms");
    expect(stylesCss).toContain("--todae-dialog-motion-duration-exit: 0ms");
    expect(stylesCss).toContain("--todae-dialog-motion-offset: 0px");

    const distTokensPath = resolve(ROOT, "dist/tokens.css");
    const distStylesPath = resolve(ROOT, "dist/styles.css");
    if (existsSync(distTokensPath) && existsSync(distStylesPath)) {
      const distTokens = readFileSync(distTokensPath, "utf8");
      const distStyles = readFileSync(distStylesPath, "utf8");
      expect(distTokens).toContain("@layer reset, todae, giwa, app;");
      expect(distTokens).toContain("--giwa-layout-page");
      expect(distTokens).toContain("--giwa-brand-accent");
      expect(distTokens).toContain("--giwa-radius-lg");
      expect(distTokens).toContain("--giwa-shadow-raised");
      expect(distTokens).toContain("--giwa-surface-chrome");
      expect(distTokens).toContain("--giwa-motion-easing-exit");
      expect(distTokens).toContain("--giwa-motion-press-scale");
      expect(distTokens).not.toMatch(/^[\t ]*--todae-giwa-/m);
      expect(distStyles).toContain("@layer reset, todae, giwa, app;");
      expect(distStyles).toContain(
        "@layer todae.reset, todae.base, todae.components, todae.theme;",
      );
      expect(distStyles).toContain("@layer todae.components");
      expect(distStyles).toContain("@layer todae.theme");
      expect(distStyles).toContain("--giwa-layout-page");
      expect(distStyles).toContain("--giwa-brand-accent");
      expect(distStyles).toContain("--giwa-motion-easing-exit");
      expect(distStyles).toContain("@layer giwa");
      expect(distStyles).toContain("scrollbar-gutter: stable");
      expect(distStyles).toContain("touch-action: manipulation");
      expect(distStyles).toContain("@media (prefers-reduced-transparency: reduce)");
      expect(distStyles).toContain("@media (prefers-contrast: more)");
      expect(distStyles).toContain("@media (prefers-reduced-motion: reduce)");
      expect(distStyles).not.toMatch(/^[\t ]*--todae-giwa-/m);
    }
  });
});

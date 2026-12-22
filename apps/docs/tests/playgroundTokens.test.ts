import { THEME_OVERRIDE_TYPES } from "@tounsoo/giwa";
import { describe, expect, it } from "vite-plus/test";
import {
  buildCssExport,
  buildDtcgExport,
  buildProviderSnippet,
  DEFAULT_PLAYGROUND_STATE,
  evaluatePlaygroundContrast,
  generateBrandScale,
  PLAYGROUND_PRESETS,
  buildGiwaThemeOverrides,
} from "../src/lib/playgroundTokens";

describe("Theme Playground token engine", () => {
  it("generates a 11-step OKLCH color scale and passes APCA contrast for all presets", () => {
    expect(PLAYGROUND_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of PLAYGROUND_PRESETS) {
      const state = {
        ...DEFAULT_PLAYGROUND_STATE,
        presetId: preset.id,
        accentHue: preset.accentHue,
        accentChroma: preset.accentChroma,
        fontPreset: preset.fontPreset,
      };
      const scale = generateBrandScale(state.accentHue, state.accentChroma);
      expect(Object.keys(scale)).toHaveLength(11);
      expect(scale["600"].colorSpace).toBe("oklch");
      expect(scale["600"].components[2]).toBe(state.accentHue);

      const contrast = evaluatePlaygroundContrast(state);
      expect(contrast.light.pass, `${preset.id} light APCA`).toBe(true);
      expect(contrast.dark.pass, `${preset.id} dark APCA`).toBe(true);
      expect(contrast.light.lc).toBeGreaterThanOrEqual(60);
      expect(contrast.dark.lc).toBeGreaterThanOrEqual(60);
    }
  });

  it("emits valid GiwaThemeOverrides using keys declared in THEME_OVERRIDE_TYPES", () => {
    const overrides = buildGiwaThemeOverrides(
      {
        ...DEFAULT_PLAYGROUND_STATE,
        accentHue: 168,
        accentChroma: 0.11,
        fontPreset: "editorial",
      },
      "light",
    );

    expect(overrides["giwa.brand.accent"]).toBeDefined();
    expect(overrides["giwa.brand.font-sans"]).toBeDefined();
    expect(overrides["giwa.layout.section"]).toBeDefined();
    expect(overrides["giwa.type.display.size"]).toBeDefined();
    expect(overrides["giwa.radius.md"]).toEqual({ value: 0.625, unit: "rem" });
    expect(overrides["giwa.shadow.raised"]).toBeDefined();
    expect(overrides["giwa.surface.chrome-blur"]).toEqual({ value: 1, unit: "rem" });
    expect(overrides["giwa.motion.press-scale"]).toBe(0.97);
    expect(overrides["button.base.motion.press.scale"]).toBe(0.97);
    for (const key of Object.keys(overrides)) {
      expect(key in THEME_OVERRIDE_TYPES || key.startsWith("color.gray.")).toBe(true);
    }
  });

  it("exports valid DTCG 2025.10 tokens with $type, $value, and $description on every leaf", () => {
    const dtcg = buildDtcgExport(DEFAULT_PLAYGROUND_STATE);
    expect(dtcg.color.giwa["600"].$type).toBe("color");
    expect(dtcg.color.giwa["600"].$description.length).toBeGreaterThan(0);
    expect(dtcg.radius.md.$value).toEqual({ value: 0.625, unit: "rem" });
    expect(dtcg.giwa.brand.accent.$value).toEqual({ $ref: "#/color/accent/default/$value" });
    expect(dtcg.giwa.layout.card.$type).toBe("dimension");
    expect(dtcg.giwa.layout.card.$value).toEqual({
      value: DEFAULT_PLAYGROUND_STATE.layoutCardRem,
      unit: "rem",
    });
    expect(dtcg.giwa.motion["press-scale"].$value).toBe(0.97);
    expect(dtcg.giwa.surface["chrome-blur"].$value).toEqual({ value: 1, unit: "rem" });
    expect(dtcg.$extensions["dev.giwa.motion"].preset).toBe("standard");
    expect(dtcg.giwa.type.display.size.$type).toBe("dimension");
    expect(dtcg.giwa.type.display.weight.$type).toBe("fontWeight");
  });

  it("emits --giwa-* / --_giwa-* CSS variables and strict TypeScript GiwaProvider snippet", () => {
    const css = buildCssExport({
      ...DEFAULT_PLAYGROUND_STATE,
      fontPreset: "system",
      elevationPreset: "deep",
      chromeStyle: "solid",
      motionPreset: "expressive",
      pressScale: 0.96,
    });
    expect(css).toContain("--_giwa-layout-section:");
    expect(css).toContain("--_giwa-radius-md: 0.625rem;");
    expect(css).toContain("--_giwa-surface-chrome-blur: 0rem;");
    expect(css).toContain("--_giwa-motion-press-scale: 0.96;");
    expect(css).toContain("[data-density],");
    expect(css).toContain("[data-motion] {");
    expect(css).toContain("--giwa-brand-accent:");
    expect(css).toContain("--giwa-layout-section:");
    expect(css).toContain("--giwa-radius-lg:");
    expect(css).toContain("--giwa-surface-chrome:");
    expect(css).toContain("--todae-shadow-raised:");
    expect(css).toContain("--giwa-type-headline-size:");
    expect(css).toContain("--todae-font-family-sans:");
    expect(css).toContain(", -apple-system,");
    expect(css).not.toContain('"-apple-system"');
    expect(css).not.toContain("--todae-giwa-");

    const snippet = buildProviderSnippet(
      { ...DEFAULT_PLAYGROUND_STATE, motionPreset: "expressive" },
      "light",
    );
    expect(snippet).toContain(
      'import { GiwaProvider, type GiwaThemeOverrides } from "@tounsoo/giwa"',
    );
    expect(snippet).toContain('import type { ReactNode } from "react"');
    expect(snippet).toContain("const themeOverrides: GiwaThemeOverrides =");
    expect(snippet).toContain("readonly children: ReactNode");
    expect(snippet).toContain('<GiwaProvider appearance="light" motion="expressive"');
    expect(snippet).toContain('"giwa.layout.section"');
    expect(snippet).toContain('"giwa.radius.md"');
    expect(snippet).toContain('"giwa.motion.press-scale"');
  });
});

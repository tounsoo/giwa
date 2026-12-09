import type { GiwaThemeOverrides, ThemeColorValue, ThemeDimensionValue } from "@tounsoo/giwa";
import { apcaContrastForOklch, formatOklchCss } from "./apca";

export type ScaleStep =
  | "50"
  | "100"
  | "200"
  | "300"
  | "400"
  | "500"
  | "600"
  | "700"
  | "800"
  | "900"
  | "950";

export type FontPresetId = "ibm-plex" | "system" | "editorial";
export type LayoutScaleId = "compact" | "balanced" | "spacious";
export type PresetId = "ceramic-indigo" | "celadon-jade" | "hanok-terracotta" | "ink-slate";

export interface PlaygroundState {
  readonly presetId: PresetId;
  readonly accentHue: number;
  readonly accentChroma: number;
  readonly fontPreset: FontPresetId;
  readonly layoutScale: LayoutScaleId;
  readonly layoutTightRem: number;
  readonly layoutInlineRem: number;
  readonly layoutGroupRem: number;
  readonly layoutCardRem: number;
  readonly layoutSectionRem: number;
  readonly typeDisplayRem: number;
  readonly typeHeadlineRem: number;
  readonly typeTitleRem: number;
  readonly typeCaptionRem: number;
  readonly typeDisplayWeight: number;
}

export interface PlaygroundPreset {
  readonly id: PresetId;
  readonly name: string;
  readonly koName: string;
  readonly description: string;
  readonly accentHue: number;
  readonly accentChroma: number;
  readonly fontPreset: FontPresetId;
}

export const SCALE_STEPS: readonly ScaleStep[] = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
];

const SCALE_STOPS: Readonly<
  Record<ScaleStep, { readonly lightness: number; readonly chromaScale: number }>
> = {
  "50": { lightness: 0.97, chromaScale: 0.11 },
  "100": { lightness: 0.93, chromaScale: 0.25 },
  "200": { lightness: 0.85, chromaScale: 0.61 },
  "300": { lightness: 0.79, chromaScale: 0.82 },
  "400": { lightness: 0.76, chromaScale: 0.89 },
  "500": { lightness: 0.56, chromaScale: 1 },
  "600": { lightness: 0.45, chromaScale: 1 },
  "700": { lightness: 0.39, chromaScale: 1.04 },
  "800": { lightness: 0.33, chromaScale: 0.93 },
  "900": { lightness: 0.27, chromaScale: 0.71 },
  "950": { lightness: 0.21, chromaScale: 0.54 },
};

const FONT_STACKS: Readonly<
  Record<
    FontPresetId,
    {
      readonly label: string;
      readonly sans: readonly string[];
      readonly mono: readonly string[];
    }
  >
> = {
  "ibm-plex": {
    label: "IBM Plex Sans + IBM Plex Sans KR (Giwa Default)",
    sans: [
      "IBM Plex Sans",
      "IBM Plex Sans KR",
      "ui-sans-serif",
      "system-ui",
      "Segoe UI",
      "sans-serif",
    ],
    mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  },
  system: {
    label: "System Bilingual Sans (UI System + Apple SD Gothic)",
    sans: ["system-ui", "-apple-system", "Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
    mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  },
  editorial: {
    label: "Editorial Bilingual (IBM Plex Sans KR + Georgia)",
    sans: ["IBM Plex Sans KR", "IBM Plex Sans", "Georgia", "serif"],
    mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
  },
};

export const LAYOUT_SCALE_PRESETS: Readonly<
  Record<
    LayoutScaleId,
    {
      readonly label: string;
      readonly tightRem: number;
      readonly inlineRem: number;
      readonly groupRem: number;
      readonly cardRem: number;
      readonly sectionRem: number;
    }
  >
> = {
  compact: {
    label: "Compact",
    tightRem: 0.25,
    inlineRem: 0.375,
    groupRem: 0.625,
    cardRem: 1,
    sectionRem: 1.25,
  },
  balanced: {
    label: "Balanced (Default)",
    tightRem: 0.25,
    inlineRem: 0.5,
    groupRem: 0.75,
    cardRem: 1.25,
    sectionRem: 1.5,
  },
  spacious: {
    label: "Spacious",
    tightRem: 0.375,
    inlineRem: 0.625,
    groupRem: 1,
    cardRem: 1.5,
    sectionRem: 2,
  },
};

export const PLAYGROUND_PRESETS: readonly PlaygroundPreset[] = [
  {
    id: "ceramic-indigo",
    name: "Ceramic Indigo",
    koName: "기와 청자 남색",
    description: "Signature Giwa hue 258° calibrated for bilingual Korean/English UI.",
    accentHue: 258,
    accentChroma: 0.14,
    fontPreset: "ibm-plex",
  },
  {
    id: "celadon-jade",
    name: "Celadon Jade",
    koName: "비색 청자",
    description: "Cool celadon green tuned cleanly for calm studio consoles.",
    accentHue: 168,
    accentChroma: 0.11,
    fontPreset: "ibm-plex",
  },
  {
    id: "hanok-terracotta",
    name: "Hanok Terracotta",
    koName: "한옥 황토",
    description: "Warm stoneware clay accent preserving crisp APCA contrast.",
    accentHue: 34,
    accentChroma: 0.13,
    fontPreset: "editorial",
  },
  {
    id: "ink-slate",
    name: "Ink Slate",
    koName: "먹색 슬레이트",
    description: "Low-chroma architectural ink tone for high-density workspaces.",
    accentHue: 245,
    accentChroma: 0.03,
    fontPreset: "system",
  },
];

export const DEFAULT_PLAYGROUND_STATE: PlaygroundState = {
  presetId: "ceramic-indigo",
  accentHue: 258,
  accentChroma: 0.14,
  fontPreset: "ibm-plex",
  layoutScale: "balanced",
  layoutTightRem: LAYOUT_SCALE_PRESETS.balanced.tightRem,
  layoutInlineRem: LAYOUT_SCALE_PRESETS.balanced.inlineRem,
  layoutGroupRem: LAYOUT_SCALE_PRESETS.balanced.groupRem,
  layoutCardRem: LAYOUT_SCALE_PRESETS.balanced.cardRem,
  layoutSectionRem: LAYOUT_SCALE_PRESETS.balanced.sectionRem,
  typeDisplayRem: 1.75,
  typeHeadlineRem: 1.5,
  typeTitleRem: 1.125,
  typeCaptionRem: 0.75,
  typeDisplayWeight: 700,
};

export const GIWA_ON_ACCENT_LIGHT: ThemeColorValue = {
  colorSpace: "oklch",
  components: [1, 0, 0],
};

export const GIWA_ON_ACCENT_DARK: ThemeColorValue = {
  colorSpace: "oklch",
  components: [0.145, 0.004, 260],
};

function roundChroma(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function roundRem(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function remValue(value: number): ThemeDimensionValue {
  return { value: roundRem(value), unit: "rem" };
}

export function generateBrandScale(
  hue: number,
  chroma: number,
): Readonly<Record<ScaleStep, ThemeColorValue>> {
  const normalizedHue = ((hue % 360) + 360) % 360;
  const clampedChroma = Math.max(0.01, Math.min(0.24, chroma));
  const makeStop = (step: ScaleStep): ThemeColorValue => {
    const stop = SCALE_STOPS[step];
    return {
      colorSpace: "oklch",
      components: [stop.lightness, roundChroma(clampedChroma * stop.chromaScale), normalizedHue],
    };
  };
  return {
    "50": makeStop("50"),
    "100": makeStop("100"),
    "200": makeStop("200"),
    "300": makeStop("300"),
    "400": makeStop("400"),
    "500": makeStop("500"),
    "600": makeStop("600"),
    "700": makeStop("700"),
    "800": makeStop("800"),
    "900": makeStop("900"),
    "950": makeStop("950"),
  };
}

export interface ContrastPairCheck {
  readonly lc: number;
  readonly minLc: number;
  readonly pass: boolean;
}

export interface PlaygroundContrastReport {
  readonly light: ContrastPairCheck;
  readonly dark: ContrastPairCheck;
}

export function evaluatePlaygroundContrast(state: PlaygroundState): PlaygroundContrastReport {
  const scale = generateBrandScale(state.accentHue, state.accentChroma);
  const lightLc = apcaContrastForOklch(GIWA_ON_ACCENT_LIGHT, scale["600"]);
  const darkLc = apcaContrastForOklch(GIWA_ON_ACCENT_DARK, scale["200"]);
  const minLc = 60;

  return {
    light: { lc: lightLc, minLc, pass: lightLc >= minLc },
    dark: { lc: darkLc, minLc, pass: darkLc >= minLc },
  };
}

export function buildGiwaThemeOverrides(
  state: PlaygroundState,
  appearance: "light" | "dark",
): GiwaThemeOverrides {
  const scale = generateBrandScale(state.accentHue, state.accentChroma);
  const fonts = FONT_STACKS[state.fontPreset];
  const isDark = appearance === "dark";

  const accentDefault = isDark ? scale["200"] : scale["600"];
  const accentHover = isDark ? scale["300"] : scale["700"];
  const accentActive = isDark ? scale["400"] : scale["800"];
  const onAccent = isDark ? GIWA_ON_ACCENT_DARK : GIWA_ON_ACCENT_LIGHT;

  return {
    "color.giwa.50": scale["50"],
    "color.giwa.100": scale["100"],
    "color.giwa.200": scale["200"],
    "color.giwa.300": scale["300"],
    "color.giwa.400": scale["400"],
    "color.giwa.500": scale["500"],
    "color.giwa.600": scale["600"],
    "color.giwa.700": scale["700"],
    "color.giwa.800": scale["800"],
    "color.giwa.900": scale["900"],
    "color.giwa.950": scale["950"],
    "color.accent.default": accentDefault,
    "color.accent.hover": accentHover,
    "color.accent.active": accentActive,
    "color.on-accent": onAccent,
    "font.family.sans": fonts.sans,
    "font.family.mono": fonts.mono,
    "giwa.brand.accent": accentDefault,
    "giwa.brand.on-accent": onAccent,
    "giwa.brand.font-sans": fonts.sans,
    "giwa.brand.font-mono": fonts.mono,
    "giwa.layout.tight": remValue(state.layoutTightRem),
    "giwa.layout.inline": remValue(state.layoutInlineRem),
    "giwa.layout.group": remValue(state.layoutGroupRem),
    "giwa.layout.kicker": remValue(0.25),
    "giwa.layout.card": remValue(state.layoutCardRem),
    "giwa.layout.section": remValue(state.layoutSectionRem),
    "giwa.layout.page": remValue(roundRem(state.layoutSectionRem + 0.5)),
    "giwa.type.display.size": remValue(state.typeDisplayRem),
    "giwa.type.display.weight": state.typeDisplayWeight,
    "giwa.type.headline.size": remValue(state.typeHeadlineRem),
    "giwa.type.title.size": remValue(state.typeTitleRem),
    "giwa.type.caption.size": remValue(state.typeCaptionRem),
  };
}

function makeScaleDtcg(scale: Readonly<Record<ScaleStep, ThemeColorValue>>, hue: number) {
  return {
    $description: `Giwa ceramic indigo/brand OKLCH color scale (hue ${String(hue)}), tuned for APCA light/dark contrast.`,
    $type: "color",
    "50": { $description: "Brand tint 50.", $type: "color", $value: scale["50"] },
    "100": { $description: "Brand tint 100.", $type: "color", $value: scale["100"] },
    "200": {
      $description: "Brand 200 (dark mode default accent).",
      $type: "color",
      $value: scale["200"],
    },
    "300": {
      $description: "Brand 300 (dark mode hover accent).",
      $type: "color",
      $value: scale["300"],
    },
    "400": {
      $description: "Brand 400 (dark mode active accent).",
      $type: "color",
      $value: scale["400"],
    },
    "500": { $description: "Brand midtone 500.", $type: "color", $value: scale["500"] },
    "600": {
      $description: "Brand 600 (light mode default accent).",
      $type: "color",
      $value: scale["600"],
    },
    "700": {
      $description: "Brand 700 (light mode hover accent).",
      $type: "color",
      $value: scale["700"],
    },
    "800": {
      $description: "Brand 800 (light mode active accent).",
      $type: "color",
      $value: scale["800"],
    },
    "900": { $description: "Brand shade 900.", $type: "color", $value: scale["900"] },
    "950": { $description: "Brand shade 950.", $type: "color", $value: scale["950"] },
  } as const;
}

export function buildDtcgResolverFiles(state: PlaygroundState) {
  const scale = generateBrandScale(state.accentHue, state.accentChroma);
  const fonts = FONT_STACKS[state.fontPreset];
  const pageRem = roundRem(state.layoutSectionRem + 0.5);

  const brand = {
    color: {
      giwa: makeScaleDtcg(scale, state.accentHue),
    },
    font: {
      family: {
        sans: {
          $description: "Bilingual Korean/English sans-serif font stack.",
          $type: "fontFamily",
          $value: [...fonts.sans],
        },
        mono: {
          $description: "Monospace font stack for token values and snippets.",
          $type: "fontFamily",
          $value: [...fonts.mono],
        },
      },
    },
  };

  const brandRoles = {
    giwa: {
      brand: {
        accent: {
          $description: "Semantic Giwa brand accent alias resolved to active appearance.",
          $type: "color",
          $value: { $ref: "#/color/accent/default/$value" },
        },
        "on-accent": {
          $description: "Semantic foreground color legible over the Giwa brand accent.",
          $type: "color",
          $value: { $ref: "#/color/on-accent/$value" },
        },
        "font-sans": {
          $description: "Primary sans-serif font stack with bilingual Korean/English pairing.",
          $type: "fontFamily",
          $value: { $ref: "#/font/family/sans/$value" },
        },
        "font-mono": {
          $description: "Monospace font stack.",
          $type: "fontFamily",
          $value: { $ref: "#/font/family/mono/$value" },
        },
      },
    },
  };

  const layout = {
    giwa: {
      layout: {
        tight: {
          $description: "Tight layout gap between closely coupled elements.",
          $type: "dimension",
          $value: remValue(state.layoutTightRem),
        },
        inline: {
          $description: "Inline layout gap between horizontal sibling controls.",
          $type: "dimension",
          $value: remValue(state.layoutInlineRem),
        },
        group: {
          $description: "Layout gap inside a cohesive group of controls or fields.",
          $type: "dimension",
          $value: remValue(state.layoutGroupRem),
        },
        kicker: {
          $description: "Vertical spacing between an eyebrow kicker and heading.",
          $type: "dimension",
          $value: remValue(0.25),
        },
        card: {
          $description: "Internal padding and rhythm inside card surfaces.",
          $type: "dimension",
          $value: remValue(state.layoutCardRem),
        },
        section: {
          $description: "Vertical spacing separating major page sections.",
          $type: "dimension",
          $value: remValue(state.layoutSectionRem),
        },
        page: {
          $description: "Outer page padding and top-level layout frame spacing.",
          $type: "dimension",
          $value: remValue(pageRem),
        },
      },
    },
  };

  const type = {
    giwa: {
      type: {
        display: {
          size: {
            $description: "Font size for display hero headings.",
            $type: "dimension",
            $value: remValue(state.typeDisplayRem),
          },
          leading: {
            $description: "Line height for display hero headings.",
            $type: "number",
            $value: 1.2,
          },
          weight: {
            $description: "Font weight for display hero headings.",
            $type: "fontWeight",
            $value: state.typeDisplayWeight,
          },
        },
        headline: {
          size: {
            $description: "Font size for primary page headlines.",
            $type: "dimension",
            $value: remValue(state.typeHeadlineRem),
          },
          leading: {
            $description: "Line height for primary page headlines.",
            $type: "number",
            $value: 1.25,
          },
          weight: {
            $description: "Font weight for primary page headlines.",
            $type: "fontWeight",
            $value: 700,
          },
        },
        title: {
          size: {
            $description: "Font size for section and dialog titles.",
            $type: "dimension",
            $value: remValue(state.typeTitleRem),
          },
          leading: {
            $description: "Line height for section and dialog titles.",
            $type: "number",
            $value: 1.35,
          },
          weight: {
            $description: "Font weight for section and dialog titles.",
            $type: "fontWeight",
            $value: 500,
          },
        },
        caption: {
          size: {
            $description: "Font size for secondary captions and helper notes.",
            $type: "dimension",
            $value: remValue(state.typeCaptionRem),
          },
          leading: {
            $description: "Line height for secondary captions and helper notes.",
            $type: "number",
            $value: 1.5,
          },
          weight: {
            $description: "Font weight for secondary captions and helper notes.",
            $type: "fontWeight",
            $value: 400,
          },
        },
      },
    },
  };

  const light = {
    color: {
      accent: {
        default: {
          $description: "Light mode brand accent default tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/600/$value" },
        },
        hover: {
          $description: "Light mode brand accent hover tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/700/$value" },
        },
        active: {
          $description: "Light mode brand accent active tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/800/$value" },
        },
      },
      "on-accent": {
        $description: "Foreground legible over the light mode brand accent (Lc >= 60).",
        $type: "color",
        $value: { $ref: "#/color/gray/0/$value" },
      },
    },
  };

  const dark = {
    color: {
      accent: {
        default: {
          $description: "Dark mode brand accent default tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/200/$value" },
        },
        hover: {
          $description: "Dark mode brand accent hover tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/300/$value" },
        },
        active: {
          $description: "Dark mode brand accent active tone.",
          $type: "color",
          $value: { $ref: "#/color/giwa/400/$value" },
        },
      },
      "on-accent": {
        $description: "Foreground legible over the dark mode brand accent (Lc >= 60).",
        $type: "color",
        $value: { $ref: "#/color/gray/950/$value" },
      },
    },
  };

  const resolver = {
    $schema: "https://www.designtokens.org/schemas/2025.10/resolver.json",
    name: "giwa",
    version: "2025.10",
    sets: {
      core: {
        sources: [{ $ref: "./giwa.brand.json" }],
        $extensions: { "dev.todae": { layer: "core" } },
      },
      giwaBrand: {
        sources: [{ $ref: "./giwa.brand-roles.json" }],
        $extensions: { "dev.todae": { layer: "contract" } },
      },
      giwaLayout: {
        sources: [{ $ref: "./giwa.layout.json" }],
        $extensions: { "dev.todae": { layer: "contract" } },
      },
      giwaType: {
        sources: [{ $ref: "./giwa.type.json" }],
        $extensions: { "dev.todae": { layer: "contract" } },
      },
    },
    modifiers: {
      appearance: {
        default: "light",
        contexts: {
          light: [{ $ref: "./appearance/light.json" }],
          dark: [{ $ref: "./appearance/dark.json" }],
        },
        $extensions: {
          "dev.todae": {
            layer: "appearance",
            attribute: "data-appearance",
            root: true,
            colorScheme: true,
          },
        },
      },
    },
    resolutionOrder: [
      { $ref: "#/sets/core" },
      { $ref: "#/modifiers/appearance" },
      { $ref: "#/sets/giwaBrand" },
      { $ref: "#/sets/giwaLayout" },
      { $ref: "#/sets/giwaType" },
    ],
  };

  return { brand, brandRoles, layout, type, light, dark, resolver };
}

export function buildDtcgExport(state: PlaygroundState) {
  const files = buildDtcgResolverFiles(state);
  return {
    $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
    color: {
      giwa: files.brand.color.giwa,
      accent: files.light.color.accent,
      "on-accent": files.light.color["on-accent"],
    },
    font: files.brand.font,
    giwa: {
      brand: files.brandRoles.giwa.brand,
      layout: files.layout.giwa.layout,
      type: files.type.giwa.type,
    },
    $extensions: {
      "dev.giwa.appearance": {
        light: files.light.color,
        dark: files.dark.color,
      },
    },
  };
}

function formatFontStackCss(fonts: readonly string[]): string {
  const genericKeywords = new Set([
    "sans-serif",
    "serif",
    "monospace",
    "ui-sans-serif",
    "ui-monospace",
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
  ]);
  return fonts.map((f) => (genericKeywords.has(f) ? f : `"${f}"`)).join(", ");
}

export function buildCssExport(state: PlaygroundState): string {
  const scale = generateBrandScale(state.accentHue, state.accentChroma);
  const fonts = FONT_STACKS[state.fontPreset];
  const sansCss = formatFontStackCss(fonts.sans);
  const monoCss = formatFontStackCss(fonts.mono);
  const tightRem = `${String(roundRem(state.layoutTightRem))}rem`;
  const inlineRem = `${String(roundRem(state.layoutInlineRem))}rem`;
  const groupRem = `${String(roundRem(state.layoutGroupRem))}rem`;
  const kickerRem = "0.25rem";
  const cardRem = `${String(roundRem(state.layoutCardRem))}rem`;
  const sectionRem = `${String(roundRem(state.layoutSectionRem))}rem`;
  const pageRem = `${String(roundRem(state.layoutSectionRem + 0.5))}rem`;
  const displayRem = `${String(roundRem(state.typeDisplayRem))}rem`;
  const displayWeight = String(state.typeDisplayWeight);
  const headlineRem = `${String(roundRem(state.typeHeadlineRem))}rem`;
  const titleRem = `${String(roundRem(state.typeTitleRem))}rem`;
  const captionRem = `${String(roundRem(state.typeCaptionRem))}rem`;

  return [
    "@layer reset, todae, giwa, app;",
    "",
    "@layer app {",
    "  :root {",
    ...SCALE_STEPS.map((step) => `    --todae-color-giwa-${step}: ${formatOklchCss(scale[step])};`),
    `    --todae-font-family-sans: ${sansCss};`,
    `    --todae-font-family-mono: ${monoCss};`,
    `    --_giwa-brand-font-sans: ${sansCss};`,
    `    --_giwa-brand-font-mono: ${monoCss};`,
    `    --_giwa-layout-tight: ${tightRem};`,
    `    --_giwa-layout-inline: ${inlineRem};`,
    `    --_giwa-layout-group: ${groupRem};`,
    `    --_giwa-layout-kicker: ${kickerRem};`,
    `    --_giwa-layout-card: ${cardRem};`,
    `    --_giwa-layout-section: ${sectionRem};`,
    `    --_giwa-layout-page: ${pageRem};`,
    `    --_giwa-type-display-size: ${displayRem};`,
    `    --_giwa-type-display-weight: ${displayWeight};`,
    `    --_giwa-type-headline-size: ${headlineRem};`,
    `    --_giwa-type-title-size: ${titleRem};`,
    `    --_giwa-type-caption-size: ${captionRem};`,
    "  }",
    "",
    "  :root,",
    "  [data-appearance],",
    "  [data-density],",
    "  [data-motion] {",
    `    --giwa-brand-font-sans: ${sansCss};`,
    `    --giwa-brand-font-mono: ${monoCss};`,
    `    --giwa-layout-tight: ${tightRem};`,
    `    --giwa-layout-inline: ${inlineRem};`,
    `    --giwa-layout-group: ${groupRem};`,
    `    --giwa-layout-kicker: ${kickerRem};`,
    `    --giwa-layout-card: ${cardRem};`,
    `    --giwa-layout-section: ${sectionRem};`,
    `    --giwa-layout-page: ${pageRem};`,
    `    --giwa-type-display-size: ${displayRem};`,
    `    --giwa-type-display-weight: ${displayWeight};`,
    `    --giwa-type-headline-size: ${headlineRem};`,
    `    --giwa-type-title-size: ${titleRem};`,
    `    --giwa-type-caption-size: ${captionRem};`,
    "  }",
    "",
    "  :root,",
    '  [data-appearance="light"] {',
    "    --todae-color-accent-default: var(--todae-color-giwa-600);",
    "    --todae-color-accent-hover: var(--todae-color-giwa-700);",
    "    --todae-color-accent-active: var(--todae-color-giwa-800);",
    "    --todae-color-on-accent: var(--todae-color-gray-0);",
    "    --giwa-brand-accent: var(--todae-color-accent-default);",
    "    --giwa-brand-on-accent: var(--todae-color-on-accent);",
    "  }",
    "",
    '  [data-appearance="dark"] {',
    "    --todae-color-accent-default: var(--todae-color-giwa-200);",
    "    --todae-color-accent-hover: var(--todae-color-giwa-300);",
    "    --todae-color-accent-active: var(--todae-color-giwa-400);",
    "    --todae-color-on-accent: var(--todae-color-gray-950);",
    "    --giwa-brand-accent: var(--todae-color-accent-default);",
    "    --giwa-brand-on-accent: var(--todae-color-on-accent);",
    "  }",
    "}",
  ].join("\n");
}

export function buildProviderSnippet(
  state: PlaygroundState,
  appearance: "light" | "dark" = "light",
): string {
  const overrides = buildGiwaThemeOverrides(state, appearance);
  return [
    'import "@tounsoo/giwa/styles.css";',
    'import { GiwaProvider, type GiwaThemeOverrides } from "@tounsoo/giwa";',
    'import type { ReactNode } from "react";',
    "",
    `const themeOverrides: GiwaThemeOverrides = ${JSON.stringify(overrides, null, 2)};`,
    "",
    "export function App({ children }: { readonly children: ReactNode }) {",
    "  return (",
    `    <GiwaProvider appearance="${appearance}" overrides={themeOverrides}>`,
    "      {children}",
    "    </GiwaProvider>",
    "  );",
    "}",
  ].join("\n");
}

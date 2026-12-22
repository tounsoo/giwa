# GiwaProvider

Root provider configuring Todae `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`, and Giwa `en`/`ko` localization in one component.

## Import

```tsx
import { GiwaProvider } from "@tounsoo/giwa";
```

Load `@tounsoo/giwa/styles.css` (self-contained with Foundation styles, theme tokens, and Giwa styles in cascade order) at the app entry:

```tsx
import "@tounsoo/giwa/styles.css";
```

For CSS-only consumers who only need tokens, import `@tounsoo/giwa/tokens.css`.

## Usage

```tsx
<GiwaProvider locale="en" appearance="light" density="comfortable" motion="standard">
  <App />
</GiwaProvider>
```

## Props

- `locale?: "en" | "ko"` (default `"en"`): Sets `lang` and localized labels for all 65 Todae strings plus Giwa defaults.
- `appearance?: "system" | "light" | "dark"`: Forwarded to `ThemeProvider`.
- `density?: "compact" | "comfortable" | "spacious"`: Forwarded to `DensityProvider`.
- `motion?: "standard" | "snappy" | "expressive" | "calm"`: Forwarded to `MotionProvider`.
- `overrides?: GiwaThemeOverrides`: Typed token overrides backed by `THEME_OVERRIDE_TYPES` (`giwa.brand.*`, `giwa.layout.*`, `giwa.radius.*`, `giwa.shadow.*`, `giwa.surface.*`, `giwa.type.*`, `color.giwa.*`, `font.family.*`, plus Todae semantic tokens).
- `strings?: Partial<Strings>` & `giwaStrings?: Partial<GiwaStrings>`: Partial localization overrides.

## Brand Palette, Fonts & CSS Variables

- `@tounsoo/giwa/tokens.css` sets Giwa's **Ceramic Slate × Celadon (`청자 슬레이트`)** high-craft identity — cool architectural slate-white light / deep obsidian-slate dark canvases, monochrome Pine-Obsidian ink primary pill actions, surgical **Celadon Jade (`oklch` hue `162°`)** focus & active accents, recessed Ceramic Slate `AppShell` rail (`--giwa-surface-rail`), whisper `1px` hairlines, `8/12/16px` nested radii + `9999px` pills, card-splitting `Accordion` motion — and configures bilingual typography (`"IBM Plex Sans"`, `"IBM Plex Sans KR"`, `"IBM Plex Mono"`) while emitting `--giwa-*` tokens.
- Load Google Fonts for `IBM Plex Sans`, `IBM Plex Sans KR`, and `IBM Plex Mono` in your document `<head>` when self-hosted fonts are not bundled.

## Composed Todae Primitives

- `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`

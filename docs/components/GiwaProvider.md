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

- `@tounsoo/giwa/tokens.css` sets Giwa's Ceramic Indigo (`oklch` hue `258`) accent, elevated multi-layer shadows, and `6/10/16px` radii in light/dark mode and configures bilingual typography (`"IBM Plex Sans"`, `"IBM Plex Sans KR"`, `"IBM Plex Mono"`) while emitting `--giwa-*` tokens (`--giwa-brand-*`, `--giwa-layout-*`, `--giwa-radius-*`, `--giwa-shadow-*`, `--giwa-surface-*`, `--giwa-type-*`).
- Load Google Fonts for `IBM Plex Sans`, `IBM Plex Sans KR`, and `IBM Plex Mono` in your document `<head>` when self-hosted fonts are not bundled.

## Composed Todae Primitives

- `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`

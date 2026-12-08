# GiwaProvider

Root provider configuring Todae `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`, and Giwa `en`/`ko` localization in one component.

## Import

```tsx
import { GiwaProvider } from "@tounsoo/giwa";
```

Always load stylesheets in order at the app entry:

```tsx
import "@tounsoo/todae/todae.css";
import "@tounsoo/giwa/tokens.css";
import "@tounsoo/giwa/styles.css";
```

## Usage

```tsx
<GiwaProvider locale="en" appearance="light" density="comfortable">
  <App />
</GiwaProvider>
```

## Props

- `locale?: "en" | "ko"` (default `"en"`): Sets `lang` and localized labels for all 65 Todae strings plus Giwa defaults.
- `appearance?: "light" | "dark" | "auto"`: Forwarded to `ThemeProvider`.
- `density?: "compact" | "comfortable" | "spacious"`: Forwarded to `DensityProvider`.
- `motion?: "standard" | "reduced" | "none"`: Forwarded to `MotionProvider`.
- `overrides?: GiwaThemeOverrides`: Typed token overrides backed by `THEME_OVERRIDE_TYPES`.
- `strings?: Partial<Strings>` & `giwaStrings?: Partial<GiwaStrings>`: Partial localization overrides.

## Composed Todae Primitives

- `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`

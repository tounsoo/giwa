---
name: giwa-setup
description: Set up standalone @tounsoo/giwa in a React + Vite+ product application with bilingual localization, cascade layers, and lint enforcement.
---

# Giwa Setup Skill

Use this skill when initializing or auditing a product application consuming `@tounsoo/giwa`.

## Steps

1. **Verify dependencies**: Install `@tounsoo/giwa` alongside React 19 (no direct `@tounsoo/todae` dependency or import required) and avoid wrapping low-level primitives directly when a Giwa component exists.
2. **Import stylesheet** in the app's root module (`@tounsoo/giwa/styles.css` is self-contained with Foundation layers, theme tokens, and Giwa styles in cascade order):
   ```tsx
   import "@tounsoo/giwa/styles.css";
   ```
   For CSS-only consumers who only need tokens, import `@tounsoo/giwa/tokens.css`.
3. **Wrap the tree in `GiwaProvider` and import all UI components from `@tounsoo/giwa`**:
   ```tsx
   import { Button, GiwaProvider, PageHeader } from "@tounsoo/giwa";

   export function Root({ children }: { children: React.ReactNode }) {
     return <GiwaProvider locale="en">{children}</GiwaProvider>;
   }
   ```
   All 61 Giwa components (providers, typography, layout, actions, forms, feedback, navigation, overlays, and data display) and essential contract types (`Appearance`, `Density`, `Motion`, `Strings`, `ThemeOverride`, `ThemeColorValue`, `ThemeDimensionValue`, `ThemeFontFamilyValue`, `ThemeLengthValue`, `ThemeShadowLayer`, `ThemeShadowValue`, `ComboboxFilterOptions`, `ComboboxCloseReason`) are exported directly from `@tounsoo/giwa` with zero raw `@tounsoo/todae` pass-through namespaces.
4. **Enable linting in `vite.config.ts`**:
   ```ts
   import { defineConfig } from "vite-plus";
   import { giwaLint } from "@tounsoo/giwa/lint/vite-plus";

   export default defineConfig({
     lint: {
       ...giwaLint,
     },
   });
   ```
5. **Run verification commands**:
   - `npx giwa doctor`
   - `npx giwa lint src`
   - `vp check --deny-warnings`
   - `vp test`

## Brand Typography & Tokens

- Load `IBM Plex Sans`, `IBM Plex Sans KR`, and `IBM Plex Mono` (for example via Google Fonts `<link>`) at your HTML entry so Giwa's bilingual Korean/English stack renders as designed.
- Consume Giwa product custom properties with `--giwa-*` (`--giwa-brand-*`, `--giwa-layout-*`, `--giwa-radius-*`, `--giwa-shadow-*`, `--giwa-surface-*`, `--giwa-type-*`).

## Discovering Components & Patterns

- Run `giwa info <Component>` for exact props, slots, defaults, and accessibility invariants.
- Read `@tounsoo/giwa/manifest.json` or `@tounsoo/giwa/llms.txt` for machine-readable inventory.

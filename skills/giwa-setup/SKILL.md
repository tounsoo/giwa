---
name: giwa-setup
description: Set up @tounsoo/giwa on top of @tounsoo/todae in a React + Vite+ product application with bilingual localization, cascade layers, and lint enforcement.
---

# Giwa Setup Skill

Use this skill when initializing or auditing a product application consuming `@tounsoo/giwa`.

## Steps

1. **Verify dependencies**: Keep `@tounsoo/todae` aligned with `@tounsoo/giwa`'s required version and avoid wrapping `@tounsoo/todae` primitives directly when a Giwa component exists.
2. **Import stylesheets in layer order** in the app's root module:
   ```tsx
   import "@tounsoo/todae/todae.css";
   import "@tounsoo/giwa/tokens.css";
   import "@tounsoo/giwa/styles.css";
   ```
3. **Wrap the tree in `GiwaProvider`**:
   ```tsx
   import { GiwaProvider } from "@tounsoo/giwa";

   export function Root({ children }: { children: React.ReactNode }) {
     return <GiwaProvider locale="en">{children}</GiwaProvider>;
   }
   ```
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
- Consume Giwa product custom properties with `--giwa-*` (`--giwa-brand-*`, `--giwa-layout-*`, `--giwa-type-*`).

## Discovering Components & Patterns

- Run `giwa info <Component>` for exact props, slots, defaults, and accessibility invariants.
- Read `@tounsoo/giwa/manifest.json` or `@tounsoo/giwa/llms.txt` for machine-readable inventory.

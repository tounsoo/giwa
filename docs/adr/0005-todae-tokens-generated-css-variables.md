# Emit `--giwa-*` CSS Custom Properties from `todae-tokens` Output

Giwa defines its **Brand Palette & Typography** (`color.giwa.*`, `color.accent.*`, `color.surface.*`, `shadow.*`, `radius.{sm,md,lg}`, `font.family.*`, `font.leading.*`, `font.letter-spacing.*`), **Brand Roles** (`giwa.brand.*`), **Layout Roles** (`giwa.layout.*`), **Radius/Shadow/Surface Roles** (`giwa.radius.*`, `giwa.shadow.*`, `giwa.surface.*`), and **Type Roles** (`giwa.type.*`, including size-specific tracking) inside its DTCG 2025.10 company resolver built via `@tounsoo/todae/tokens-builder` (`buildCompanyTokens`), and compiles them through [scripts/build-tokens.ts](../../scripts/build-tokens.ts) to emit clean `--giwa-*` public CSS custom properties in `@layer todae.theme` aligned with [DESIGN.md](../../DESIGN.md).

## Rationale & Mechanism

- `buildCompanyTokens` validates all light/dark APCA contrast pairs against Todae's merged graph, emits `@layer todae.theme` appearance blocks overriding `--todae-color-accent-*` and `--todae-font-family-*`, and generates `THEME_OVERRIDE_TYPES` for `<GiwaProvider overrides={...}>`.
- Because upstream `todae-tokens build` hardcodes `--todae-` before custom company tokens (`--todae-giwa-*`), `scripts/build-tokens.ts` rewrites each `--todae-giwa-<name>` declaration into:
  ```css
  --giwa-<name>: var(--_giwa-<name>, var(--_todae-giwa-<name>, <fallback>));
  ```
  and updates `tokens/generated/tokens.catalog.json` `cssVar` entries to `--giwa-*`.
- Preserving `--_todae-giwa-*` inside the fallback chain keeps `ThemeProvider` / `GiwaProvider` typed `overrides={{ "giwa.*": ... }}` functional without maintaining a separate runtime style serializer.
- This upstream company-token prefix gap is logged in [todae-fitness/2026-12-07-05-brand-tokens-and-eval-gaps.md](../../todae-fitness/2026-12-07-05-brand-tokens-and-eval-gaps.md).

## Consequences

- Product apps and Giwa's `@layer giwa` stylesheet consume `--giwa-*` tokens (`--giwa-brand-*`, `--giwa-layout-*`, `--giwa-radius-*`, `--giwa-shadow-*`, `--giwa-surface-*`, `--giwa-type-*`).
- Brand accent (`color.giwa.*`, hue `258`), tactile shadows (`shadow.*`), `6/10/16px` radii, and bilingual IBM Plex fonts flow through Todae's `--todae-*` variables automatically.
- `vp run tokens:check` enforces deterministic CSS, catalog JSON, override types, and APCA light/dark contrast checks with zero drift.

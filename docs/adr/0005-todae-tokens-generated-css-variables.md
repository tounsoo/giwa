# Use `todae-tokens` Generated `--todae-giwa-*` CSS Variables Directly

Giwa defines its layout spacing roles (`giwa.layout.*`) and type scale roles (`giwa.type.*`) inside its DTCG 2025.10 company resolver built by `todae-tokens build`, and consumes the generated `--todae-giwa-*` CSS custom properties directly inside `@layer giwa` rather than maintaining a parallel `--giwa-*` CSS variable layer.

## Considered Options

- **Emit hand-written `--giwa-*` aliases alongside `todae-tokens` output**: Gives shorter variable names, but bypasses `todae-tokens` APCA/layer checks and breaks `ThemeProvider`'s typed `THEME_OVERRIDE_TYPES` overrides unless kept in sync manually.

## Consequences

- `ThemeProvider` runtime overrides (`overrideTypes={THEME_OVERRIDE_TYPES}`), light/dark APCA verification, and `tokens.catalog.json` stay single-sourced in `todae-tokens --check`.
- This naming quirk (`--todae-` prefix on company-namespace tokens) is logged in `todae-fitness/` for potential upstream refinement in `@tounsoo/todae`.

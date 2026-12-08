# Self-Contained Styles & Standalone `@tounsoo/giwa` Consumption

Product applications installing `@tounsoo/giwa` must be completely self-sufficient without declaring a direct dependency on `@tounsoo/todae` or writing any `@tounsoo/todae` JavaScript or stylesheet imports.

## Context

[ADR-0006](./0006-single-package-foundation-reexports.md) eliminated split TypeScript/React imports by re-exporting all approved Foundation primitives, hooks, formatters, and types from `@tounsoo/giwa` and `@tounsoo/giwa/primitives`. However, three standalone gaps remained:

1. **Stylesheet dependency**: Product apps still had to install `@tounsoo/todae` directly to import `@tounsoo/todae/todae.css` and `@tounsoo/giwa/tokens.css` before `@tounsoo/giwa/styles.css`.
2. **Canonical examples, scaffolds & docs**: `src/examples/*.tsx`, `giwa scaffold`, component docs, and pattern docs still imported primitives directly from `@tounsoo/todae`.
3. **CLI diagnostics**: `giwa doctor` warned whenever `@tounsoo/todae` was absent from a consumer app's `package.json` and failed when `@tounsoo/todae/todae.css` was not imported.

## Decision

1. **Self-Contained `dist/styles.css` ([vite.config.ts](../../vite.config.ts))**:
   - During `vp pack`, `pack.onSuccess()` resolves `@tounsoo/todae/todae.css` strictly from the installed published npm package (`node_modules/@tounsoo/todae`), prepends `@layer reset, todae, giwa, app;` and `@layer todae.reset, todae.base, todae.components, todae.theme;`, and concatenates `todae.css` → `tokens/generated/todae-theme.css` → `src/styles/giwa.css` into `dist/styles.css`.
   - `dist/tokens.css` stays token-only (`@layer reset, todae, giwa, app;` + theme tokens) for CSS-only token consumers.

2. **Zero Direct `@tounsoo/todae` in Consumer-Facing Surfaces**:
   - Every file in `src/examples/*.tsx`, all `BUILTIN_SCAFFOLDS` in `src/cli/commands.ts`, component docs, bilingual pattern docs, `skills/giwa-setup/SKILL.md`, `llms.txt`, and `docs/migration/from-todae.md` import UI components and styles strictly from `@tounsoo/giwa`.
   - Internal `@tounsoo/todae` composition inside `src/components/`, `src/providers/`, `src/manifest/build.ts`, `scripts/build-tokens.ts`, and `package.json` exact pin (`0.13.0`) remain intact per `@tounsoo/giwa`'s architecture and Published-Only Rule.

3. **Standalone-Ready `giwa doctor` ([src/cli/commands.ts](../../src/cli/commands.ts))**:
   - Passes consumer apps with zero direct `@tounsoo/todae` dependency and a single `import "@tounsoo/giwa/styles.css";` entrypoint.
   - Continues validating exact pins (`^\d+\.\d+\.\d+$`) if `@tounsoo/todae` is explicitly declared (and strictly requires it for `@tounsoo/giwa` itself), and validates cascade order if legacy `@tounsoo/todae/todae.css` or `@tounsoo/giwa/tokens.css` imports are present alongside `@tounsoo/giwa/styles.css`.

## Consequences

- Product apps install React 19 + `@tounsoo/giwa`, import `@tounsoo/giwa/styles.css` once, and import every component, primitive, hook, and type solely from `@tounsoo/giwa`.
- Multi-package legacy consumers importing `@tounsoo/todae/todae.css -> @tounsoo/giwa/tokens.css -> @tounsoo/giwa/styles.css` remain supported with an informational note in `giwa doctor`.

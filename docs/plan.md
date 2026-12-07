# Giwa (`@tounsoo/giwa`) Phased Implementation Plan

> **Source**: [concept.md](./concept.md) (sha256 `b258f635d0dbf1fbf0872c739f1b55619667cf19401a16fceff972ba7608e402`)  
> **PRD Spec**: [spec.md](./spec.md) · [GitHub Issue #1](https://github.com/tounsoo/giwa/issues/1)  
> **Baseline Todae Version**: `@tounsoo/todae@0.13.0` (exact pin)

## 1. `grill-with-docs` Resolution of Concept Page Questions

All 10 frontier questions from `docs/concept.md` were evaluated against the published `@tounsoo/todae@0.13.0` package, Todae MCP (`https://todae.omsoo.design/api/mcp`), and Vite+ `1.9.0`. None of the Page's recommended answers are contradictory or dangerously irreversible, so every recommendation is adopted:

| # | Question | Decision (Adopted Recommendation) | Follow-On Notes |
|---|---|---|---|
| Q1 | Package name: `@tounsoo/giwa` or `@tounsoo/giwa-react`? | `@tounsoo/giwa` with subpath exports (`.`, `./tokens.css`, `./styles.css`, `./tokens.json`, `./manifest.json`, `./llms.txt`, `./lint/*`, `./codemod`, `./patterns/*`, `./skills/*`). | Mirror Todae's subpath packaging; split `@tounsoo/giwa-tokens` only if a non-React consumer materializes. |
| Q2 | Opinionated look vs composition and patterns first? | Composition and patterns first; a Giwa theme second. | Start with neutral APCA-verified tokens + layout/type roles; layer brand palette once Ben finalizes visual direction. |
| Q3 | Which recipes become Giwa components vs docs? | Only stable compositions across products (`AppShell`, `DataTable`, `FilterBar`, `ConfirmDialog`, `FormField`, `FormSection`, `FormActions`, `PageHeader`, `IconButton`, `StatusBadge`, `EmptyState`, `GiwaToaster`). | Less uniform flows (`onboarding`, `wizard`, `settings`) stay documented patterns + scaffold templates. |
| Q4 | Does Giwa own layout spacing roles or propose to Todae? | Giwa owns layout spacing roles first (`giwa.layout.*`), then proposes generic additions to Todae if validated. | Built via `todae-tokens` on Todae's `space.*` core scale. |
| Q5 | Agent surfaces for v0: is an MCP server needed? | CLI (`giwa info`, `giwa pattern`, `giwa scaffold`, `giwa doctor`, `giwa lint`), `manifest.json`, `llms.txt`, `AGENTS.md`, and `skills/` first; no MCP server in v0. | Revisit MCP only if the agent-readiness eval shows CLI lookup is too coarse. |
| Q6 | Which linters must Giwa support at v0? | Standalone `giwa lint` and the Oxlint/Vite+ adapter (`./lint/vite-plus`, `./lint/oxlint`) in P1; ESLint and Biome adapters in P2. | One Rule Core guarantees exact diagnostic parity across all adapters. |
| Q7 | Should Giwa use Vite+ (`vp`) for everything including CI? | Yes: `vp check --deny-warnings`, `vp test`, `vp pack`, `vp run --cache`. | Single `vite.config.ts` configuration; CI pinned to `voidzero-dev/setup-vp@v1.22.0`. |
| Q8 | CSS rules: core checker only or stylelint adapter? | Core checker (`postcss` inside `giwa lint`) first. | Oxlint does not lint CSS; stylelint adapter stays optional until demanded. |
| Q9 | Who logs Todae-fitness and who triages? | Coding agents log `todae-fitness/<date>-<task>.md` per unit of work; Mike triages weekly (with consolidated triage in P3). | Strict Published-Only Rule enforced via `AGENTS.md`. |
| Q10 | Sermon-translator v0 migration scope? | Tokens (`@tounsoo/giwa/tokens.css`, layout roles) plus `FieldLabel` (`FormField`) and `ConfirmDialog` first, expanding via codemod and ESLint adapter. | Repo `sermon-translator` is not mounted here; P2 prepares codemod + migration guide and proves the path on `giwa-test-app`. |

### Round 2 Clarifications (Resolved Within Plan Scope)

- **Docs location**: Component docs live in `docs/components/`, bilingual pattern docs in `docs/patterns/{en,ko}/`, and migration guides in `docs/migration/`, shipped in the npm package alongside `llms.txt` and `skills/`.
- **Versioning policy**: `0.x` semver managed by Changesets (`@changesets/cli`). Breaking API changes require a deprecation shim (emitting a dev warning via `warnDeprecatedOnce`) plus a `giwa codemod` transform for at least one minor release before removal.
- **Linter package layout**: Ship adapters as subpath exports (`@tounsoo/giwa/lint/oxlint`, `@tounsoo/giwa/lint/vite-plus`, `@tounsoo/giwa/lint/eslint`, `@tounsoo/giwa/lint/biome`) and codemods (`@tounsoo/giwa/codemod`) inside `@tounsoo/giwa` first to keep versioning atomic while preserving clean tree-shakeable entrypoints.

---

## 2. Independent Architecture Review & Published Todae 0.13.0 Gap Audit

Inspected strictly via published surfaces (`@tounsoo/todae@0.13.0` npm tarball + `https://todae.omsoo.design/api/mcp`) under the Published-Only Rule:

### Verification of Concept Page Gap List against `@tounsoo/todae@0.13.0`

1. **`DEFAULT_STRINGS` not exported from main entry**: **Confirmed**. `dist/providers/StringsProvider.d.ts` exports `StringsProvider`, `useStrings`, and `Strings`; `DEFAULT_STRINGS` is declared in `dist/providers/strings.d.ts` (unexported from `.`). Giwa implements complete `en` and `ko` dictionaries against the public `Strings` type without importing unexported internals.
2. **No `Field.Label`; label is `Label.Root` in `Field.Group`**: **Confirmed** in published schema (`Label.Root` + `Field.Group`). `FormField` encapsulates this wiring.
3. **App shell exists only as a docs recipe**: **Confirmed** (`app-shell` recipe via MCP). `AppShell` packages it cleanly.
4. **No layout spacing roles**: **Confirmed** in `tokens/core.json` and `tokens/density/comfortable.json`. Giwa adds `giwa.layout.*` tokens.
5. **Button automatic tooltip relies on Popover API + anchor positioning**: **Confirmed** (`Button.Root` accepts `tooltip?: boolean`). Giwa `IconButton` preserves `tooltip` pass-through.
6. **No icon set**: **Confirmed** (deliberate). `IconButton` accepts any `ReactNode` icon and renders it inside `Button.Icon`.
7. **No breakpoint token**: **Confirmed** (`tokens/tokens.generated.json` has no media/breakpoint tokens). `AppShell` exposes `narrowBreakpoint` defaulting to `'(min-width: 48rem)'`.
8. **Component metadata lacks slots, a11y contract, and usage rules**: **Confirmed** in `schema/components.json` (`name`, `description`, `props` only). Giwa `manifest.json` adds `builtOn`, `slots`, `a11y`, `rules`, `patterns`, `status`, and `example`.
9. **Recipes are docs only, not importable/lintable**: **Confirmed** (`list_recipes` returns 24 doc recipes). Giwa packages chosen ones and lints raw primitive usage via `giwa/no-raw-todae-primitive`.

### Additional Gaps Discovered During Audit (Logged in Baseline `todae-fitness`)

10. **`TextVariant` is closed (`'label'`) and not module-augmentable**: Unlike `ButtonVariants`, `Densities`, and `Motions`, `dist/components/Text.d.ts` defines `export type TextVariant = 'label';` with no augmentable interface. Giwa wraps `Text.Root` with `role?: 'display' | 'headline' | 'title' | 'body' | 'label' | 'caption'` and token-backed CSS classes in `@layer giwa`.
11. **`todae-tokens build` emits `--todae-` prefix for company tokens**: Verified via MCP `build_tokens`: `giwa.layout.page` emits `--todae-giwa-layout-page` inside `@layer todae.theme` + `THEME_OVERRIDE_TYPES`. Giwa consumes `--todae-giwa-*` directly (ADR-0005) so `ThemeProvider` overrides work without CSS variable drift.
12. **Todae MCP returns `http://localhost:3000/...` for `docsUrl`**: Observed across `list_recipes`, `get_docs_page`, and `scaffold_design_system` responses instead of `https://todae.omsoo.design/...`.
13. **Published 0.13.0 tarball ships no `llms.txt` or skills**: Confirmed by listing all 420 tarball entries. Giwa explicitly ships `llms.txt`, `AGENTS.md`, `manifest.json`, and `skills/` inside its npm tarball.

---

## 3. Phased Plan & Stacked PR Map

| Phase | PR / Repo | Ticket | Scope |
|---|---|---|---|
| **P0** | PR #1 (`tounsoo/giwa`) | [#2](https://github.com/tounsoo/giwa/issues/2) | `docs/concept.md`, `docs/plan.md`, `docs/spec.md`, `GLOSSARY.md`, ADRs `0001`–`0005`, `AGENTS.md`, `CODING_STANDARDS.md`, `todae-fitness/` schema & baseline. |
| **P0** | PR #2 (`tounsoo/giwa`) | [#3](https://github.com/tounsoo/giwa/issues/3) | Vite+ (`1.9.0`) repo scaffold, exact `@tounsoo/todae@0.13.0` pin, `vite.config.ts`, `tsconfig.json`, `tests/setup.ts`, Changesets, Dependabot, CI (`setup-vp@v1.22.0` + `todae-latest-canary`). |
| **P1** | PR #3 (`tounsoo/giwa`) | [#4](https://github.com/tounsoo/giwa/issues/4) | DTCG company resolver (`tokens/`), `todae-tokens` build & `--check`, CSS cascade layers (`tokens.css`, `styles.css`), `en`/`ko` locales, `GiwaProvider`, `Text` type-role wrapper, APCA & DOM tests. |
| **P1** | PR #4 (`tounsoo/giwa`) | [#5](https://github.com/tounsoo/giwa/issues/5) | Core v0 components (`FormField`, `FormSection`, `FormActions`, `ConfirmDialog`, `PageHeader`, `IconButton`, `StatusBadge`, `EmptyState`, `GiwaToaster`), compile-time `never` type guards, `axe-core` tests. |
| **P1** | PR #5 (`tounsoo/giwa`) | [#6](https://github.com/tounsoo/giwa/issues/6) | `manifest.json` generator + CI drift check, `llms.txt`, `skills/giwa-setup/SKILL.md`, component docs, Rule Core (8 rules), Oxlint/Vite+ adapter (`./lint/oxlint`, `./lint/vite-plus`), shared fixture parity suite, `giwa` CLI (`lint`, `doctor`, `info`, `pattern`, `scaffold`). |
| **P2** | PR #6 (`tounsoo/giwa`) | [#7](https://github.com/tounsoo/giwa/issues/7) | Packaged recipes (`AppShell`, `DataTable`, `FilterBar`) and 6 v0 bilingual patterns (`forms-and-validation`, `empty-loading-error`, `navigation-and-app-shell`, `data-tables-and-lists`, `dialogs-and-confirmation`, `notifications-and-toasts`), skills, `src/examples/` verified with `axe-core`. |
| **P2** | PR #7 (`tounsoo/giwa`) | [#8](https://github.com/tounsoo/giwa/issues/8) | ESLint 10 & Biome 2.6 adapters verified in shared fixture parity suite, deprecation shims (`warnDeprecatedOnce`), `@tounsoo/giwa/codemod`, `giwa adopt` scanner/dashboard, consumer CI workflow preset, `docs/migration/sermon-translator.md`. |
| **P3** | PR #8 (`tounsoo/giwa`) | [#9](https://github.com/tounsoo/giwa/issues/9) | 3 v1 patterns (`search-and-filter`, `settings`, `onboarding`) + consolidated `todae-fitness/TRIAGE-2026-12-07.md` report. |
| **P3** | PR #1 (`tounsoo/giwa-test-app`) | [test-app #1](https://github.com/tounsoo/giwa-test-app/issues/1) | Outside-consumer "Staff Console" installing packed `@tounsoo/giwa`, enabling `giwaLint`, exercising all components/patterns in `en` & `ko`, proving `giwa doctor`/`lint`/`adopt`, logging `giwa-fitness/`. |
| **P3** | PR #2 (`tounsoo/giwa-test-app`) | [test-app #2](https://github.com/tounsoo/giwa-test-app/issues/2) | Pre-registered Agent-Readiness Eval with frozen judge criteria (`JUDGE_SHA256`), 5 tasks × 3 conditions paired ablation runs, blinded scoring & comparison report. |

---

## 4. Questions for Ben (Non-Blocking for P0–P3 Build; Needed Before `0.1.0` Release)

1. **First npm publish & OIDC trusted publishing**: Should `@tounsoo/giwa` publish `0.1.0` via GitHub Actions npm OIDC (like `@tounsoo/todae`), and do you want to configure the npm package trusted-publisher entry after reviewing these PRs?
2. **Generated CSS variable prefix**: `todae-tokens build` emits `--todae-giwa-*` (e.g., `--todae-giwa-layout-page`). Should Giwa keep `--todae-giwa-*` directly (our P1 choice for clean `ThemeProvider` override integration) or also alias `--giwa-*`?
3. **Brand palette & typography direction**: Giwa starts on Todae's neutral APCA-verified palette and sans font stack so composition and patterns ship first. Do you have a specific brand accent hue or Korean/English typeface pairing for `0.1.0`?
4. **Sermon-translator migration**: `tounsoo/sermon-translator` is not mounted in this workspace. Once `@tounsoo/giwa` is published, should we run `giwa codemod` + ESLint adapter on `sermon-translator` in a follow-up PR there?
5. **Docs hosting & private `tounsoo/home` skills**: Where should the Giwa docs/playground site deploy (e.g., `giwa.omsoo.design`), and are there repo-specific overrides in `tounsoo/home` (which returned HTTP 403/404 from this token) that differ from upstream `mattpocock/skills` and `emilkowalski/skills`?
6. **Seed commit confirmation**: Both empty repos required one `--allow-empty` root commit on `main` (`efb0400` in `tounsoo/giwa`, `8fe6306` in `tounsoo/giwa-test-app`) so GitHub could accept PR #1. Confirming this matches your expectation before merging.

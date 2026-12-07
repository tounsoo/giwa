# Giwa (`@tounsoo/giwa`) Product Requirements Document (PRD)

> Published in [GitHub Issue #1](https://github.com/tounsoo/giwa/issues/1).

## Problem Statement

Product teams and AI coding agents building on `@tounsoo/todae` currently start from a deliberately unopinionated, low-level foundation. Because Todae leaves out product-level defaults, layout spacing roles, packaged recipes, localized UI copy, and design-system-level lint enforcement, each product app (such as `sermon-translator`) repeatedly invents its own local wrappers (`FieldLabel`, `ConfirmDialog`, `ActionIcon`, `StaffShell`), maintains hundreds of lines of custom layout CSS aliases, copies unexported internal strings, and risks diverging on accessibility, tokens, and component composition. Furthermore, without machine-readable component/pattern contracts, skills, and linter-agnostic enforcement, AI agents building product screens drift toward raw CSS literals, raw Todae primitives where standardized compositions belong, or missing accessibility contracts, while Todae itself lacks systematic outside-consumer telemetry showing where its published npm package, types, and docs fall short.

## Solution

Build **Giwa** (`@tounsoo/giwa`) in its own outside-consumer repository (`tounsoo/giwa`), layered directly on an exact pinned version of `@tounsoo/todae` (`0.13.0`) installed from npm:

1. **DTCG Token Layer & Provider**: A company DTCG 2025.10 token package built with `todae-tokens build` providing product layout spacing roles and type scale roles with APCA contrast compliance, paired with `GiwaProvider` (theme, density, motion, and en/ko localization) and Giwa's `Text` role wrapper.
2. **Opinionated Core Components & Packaged Recipes**: Thin, strictly typed, ref-forwarding React wrappers composing Todae exports with fixed product defaults (`FormField`, `FormSection`, `FormActions`, `ConfirmDialog`, `PageHeader`, `IconButton`, `StatusBadge`, `EmptyState`, `GiwaToaster`, `AppShell`, `DataTable`, `FilterBar`) and zero forked Todae behavior.
3. **Patterns Layer**: Documented bilingual (en/ko) pattern specifications with anatomy, component mapping, microcopy, accessibility, responsive behavior, do/don't rules, machine-readable pattern manifests, agent skills, and tested canonical examples (6 v0 patterns + 3 v1 patterns).
4. **Agent-Ready Metadata & Linter-Agnostic Tooling**: Generated `manifest.json`, `llms.txt`, agent `skills/`, a standalone `giwa` CLI (`lint`, `doctor`, `info`, `pattern`, `scaffold`, `codemod`, `adopt`), a single linter-agnostic Rule Core (TS/TSX via `oxc-parser`, CSS via `postcss`) feeding thin Oxlint/Vite+, ESLint, and Biome adapters verified against a shared fixture parity suite, plus deprecation shims, codemods, an adoption scanner, and a reusable consumer CI workflow.
5. **Empirical Feedback Loops**: A structured `todae-fitness/` log enforcing the Published-Only Rule in `tounsoo/giwa`, and a real outside-consumer test app (`tounsoo/giwa-test-app`) installing packed `@tounsoo/giwa` from npm to prove end-to-end adoption and execute a pre-registered, frozen-judge agent-readiness ablation eval.

## User Stories

1. As a product engineer using `@tounsoo/giwa`, I want to import `@tounsoo/todae/todae.css`, `@tounsoo/giwa/tokens.css`, and `@tounsoo/giwa/styles.css` and wrap my app in a single `GiwaProvider`, so that appearance, density, motion, and en/ko localization work consistently without configuring four separate providers.
2. As a product engineer, I want Giwa layout spacing tokens (`tight`, `inline`, `group`, `kicker`, `card`, `section`, `page`) built through `todae-tokens` with `$description` metadata, so that I never invent local `--layout-*` aliases or raw pixel/rem spacing.
3. As a product engineer, I want type roles (`display`, `headline`, `title`, `body`, `label`, `caption`) exposed through a typed `Text` component, so that headings and metadata follow consistent typography tokens across pages.
4. As a product engineer, I want `FormField`, `FormSection`, and `FormActions`, so that labels, descriptions, fieldsets, error messages, and a single primary form commit action are wired accessibly with minimal boilerplate.
5. As a product engineer, I want `ConfirmDialog` built on Todae's `Dialog.Root role="alertdialog"`, so that destructive actions enforce explicit confirmation, put initial focus on Cancel, disable backdrop dismissal, and restore focus safely.
6. As a product engineer, I want `PageHeader`, `IconButton`, `StatusBadge`, `EmptyState`, and `GiwaToaster` (`createGiwaToaster`), so that recurring page headers, icon buttons with mandatory accessible names, status tones, empty states, and app-wide notifications share one product language.
7. As a product engineer, I want `AppShell`, `DataTable`, and `FilterBar` packaged from Todae's recipes, so that multi-page navigation, responsive drawers, sortable/selectable tables, and toolbar filters do not require copying hundreds of lines per app.
8. As a bilingual product user, I want built-in English (`en`) and Korean (`ko`) defaults in `GiwaProvider` and all Giwa components/patterns, so that Korean and English interfaces render localized labels, status badges, and assistive announcements out of the box.
9. As an accessibility-conscious engineer, I want every component, token set, and canonical pattern example verified against APCA contrast thresholds (Lc 60 text / Lc 30 graphics / Lc 75 body text) and `axe-core` with zero violations, so that accessibility regressions are caught before merge.
10. As an AI coding agent building product UI, I want `@tounsoo/giwa/manifest.json`, `llms.txt`, consumer `AGENTS.md` rules, and pattern `SKILL.md` files shipped in the npm package, so that I know exact component props, slots, a11y contracts, and rules without guessing.
11. As an AI coding agent, I want `giwa info <component>`, `giwa pattern <id>`, and `giwa scaffold <pattern>` in the CLI, so that I can look up contracts and generate pattern-compliant screen starting points from the terminal.
12. As a consumer team using Vite+ (`vp lint` / `vp check`), I want to spread `giwaLint` from `@tounsoo/giwa/lint/vite-plus` into `vite.config.ts`, so that Giwa lint rules run natively in Oxlint with one import and one spread.
13. As a consumer team using ESLint or Biome instead of Oxlint, I want `@tounsoo/giwa/lint/eslint` and `@tounsoo/giwa/lint/biome` adapters backed by the same Rule Core and verified by a shared fixture parity suite, so that diagnostics and autofixes match across linters.
14. As a consumer engineer or agent hitting a lint error, I want every Giwa diagnostic message to name the exact fix (and provide an autofix where deterministic), plus standalone `giwa lint` for CSS and linter-free environments, so that violations can be resolved immediately.
15. As a consumer engineer maintaining a product app like `sermon-translator`, I want `giwa doctor`, `@tounsoo/giwa/codemod` (`giwa codemod`), deprecation shims, a reusable CI workflow preset, and `giwa adopt`, so that migrating off raw Todae wrappers and tracking adoption is automated and low-risk.
16. As a design-system maintainer on `tounsoo/giwa`, I want CI to verify `todae-tokens --check`, `generate-manifest --check`, `vp check --deny-warnings`, `vp test`, `vp pack`, and a canary job against `@tounsoo/todae@latest`, so that token, metadata, type, and upstream compatibility regressions fail fast.
17. As a Todae maintainer, I want Giwa agents to follow the Published-Only Rule and record structured `todae-fitness/` logs (including `needed-source` events) culminating in a triaged gap report, so that every friction point in Todae's published npm surface is measured and actionable.
18. As an engineering lead evaluating agent readiness, I want `tounsoo/giwa-test-app` to install packed `@tounsoo/giwa` as a true outside consumer and run a pre-registered, frozen-judge ablation eval comparing raw Todae, Giwa without agent docs, and full agent-ready Giwa, so that Giwa's impact on correctness, rule compliance, a11y, and efficiency is measured empirically.

## Implementation Decisions

- **Repository & Versioning Boundary**: `tounsoo/giwa` publishes one unified npm package `@tounsoo/giwa` with subpath exports (`.`, `./tokens.css`, `./styles.css`, `./tokens.json`, `./manifest.json`, `./llms.txt`, `./lint/oxlint`, `./lint/vite-plus`, `./lint/eslint`, `./lint/biome`, `./codemod`, `./patterns/*`, `./skills/*`). `@tounsoo/todae` is pinned to exact version `0.13.0` (no semver range).
- **Published-Only Rule**: All agents in `tounsoo/giwa` read only installed `node_modules/@tounsoo/todae`, `https://todae.omsoo.design`, and `https://todae.omsoo.design/api/mcp` — never `tounsoo/todae` source on GitHub. Gaps requiring source knowledge are logged as `needed-source` events under `todae-fitness/`.
- **Unified Toolchain**: `tounsoo/giwa` and `tounsoo/giwa-test-app` standardize on Vite+ (`vp check --deny-warnings`, `vp test`, `vp pack`, `vp run --cache`) configured in `vite.config.ts`, with Changesets for versioning and Dependabot for grouped monthly dependency updates.
- **Tokens & CSS Cascade Layers**: DTCG 2025.10 JSON sets under `tokens/` build via `todae-tokens build` into `todae-theme.css` (`@layer todae.theme`), `tokens.catalog.json`, and `todae-theme.types.ts` (`THEME_OVERRIDE_TYPES`). Company tokens emitted by `todae-tokens` receive the `--todae-` prefix (`--todae-giwa-*`); Giwa stylesheets and components consume `--todae-giwa-*` directly inside `@layer reset, todae, giwa, app;` so `ThemeProvider` overrides propagate without drift.
- **Strict Type-Level Composition**: Components always wrap and compose Todae exports, forward native attributes/refs, use closed string unions for props (e.g., `status`, `confirmTone`, `headingLevel`, `role`), ban contradictory prop combinations via `never` types, and never re-implement Todae overlay, focus, or selection mechanics.
- **Linter-Agnostic Rule Core + Thin Adapters**: Rule Core parses TS/TSX via `oxc-parser` and CSS via `postcss` and owns all 8 rule implementations, diagnostic codes, fix-naming message formatters, and autofix text edits. Thin adapters for Oxlint/Vite+ (shipped P1), ESLint 10 (P2), and Biome 2.6 (P2) translate Rule Core diagnostics/fixes or declare unsupported rules explicitly (`AdapterCapabilities`) surfaced by `giwa doctor`.
- **Single-Source Manifest & Parity Verification**: `manifest.json` is generated from component/rule/pattern metadata and checked in CI against `src/index.ts` exports to prevent drift. A shared lint fixture suite executes every rule fixture across Rule Core, standalone `giwa lint`, Oxlint (`vp lint`), ESLint, and Biome, asserting identical `ruleId`, `line`, and exact `message`.
- **Pre-Publish Outside Consumer Integration & Frozen-Judge Eval**: `tounsoo/giwa-test-app` installs packed `@tounsoo/giwa` tarballs (matching real npm tarball contents/exports until `0.1.0` is published on npm) and executes a frozen-SHA256 judge harness (`evals/agent-readiness/judge.ts`) verifying `sha256(judge-criteria.json) === JUDGE_SHA256` across paired runs of 5 tasks × 3 conditions.

## Testing Decisions

Tests verify external behavior strictly at public seams without inspecting private internals or writing tautological assertions. Pre-agreed public seams:

1. **Token Build & Contrast Seam**: Running `todae-tokens build --check` on `tokens/resolver.json` and evaluating APCA `contrastResults` from `@tounsoo/todae/tokens-builder` verifies all light/dark pairs meet APCA minimums and every token carries `$description`.
2. **Rendered DOM, Keyboard & Accessibility Seam**: Rendering Giwa components, providers, and canonical pattern examples in `jsdom` via `@testing-library/react` and `@testing-library/user-event`, testing user interactions (keyboard navigation, focus placement/restoration, form validation, sorting/selection/filtering, en/ko switching) and running `axe-core` expecting 0 violations, alongside `tsc`/Vite+ type-checking (`tests/type-guards.test-d.ts`) for compile-time banned props.
3. **Rule Core & Multi-Linter Fixture Parity Seam**: Executing the shared fixture suite (`fixtures/lint/`) against Rule Core, `giwa lint`, Vite+ Oxlint (`vp lint`), ESLint 10, and Biome 2.6, asserting exact `ruleId`, `line`, `message`, and autofix output equivalence (or explicit unsupported-rule reporting).
4. **CLI Subprocess & Codemod Idempotency Seam**: Invoking the built `dist/cli.js` binary (`lint`, `doctor`, `info`, `pattern`, `scaffold`, `codemod`, `adopt`) via subprocesses and asserting exit codes, JSON/text stdout, scaffold validity, and codemod idempotency.
5. **Outside-Consumer Tarball & Frozen-Judge Eval Seam**: Packing `@tounsoo/giwa` with `pnpm pack`, installing the `.tgz` into `tounsoo/giwa-test-app`, running `vp check --deny-warnings`, `vp test`, `giwa lint`, `giwa doctor`, and scoring blinded candidate outputs with `evals/agent-readiness/judge.ts`.

## Out of Scope

- Direct npm registry publishing (`npm publish`), OIDC token setup, or GitHub Actions secret provisioning (requires Ben's npm account/authorization).
- Directly committing changes to the `tounsoo/sermon-translator` repository (not mounted in this workspace; addressed via codemod, ESLint adapter, and documented migration guide proven on `giwa-test-app`).
- Running an HTTP/stdio MCP server for Giwa in v0 (CLI + `manifest.json` + `llms.txt` + `skills/` ship first per the concept Page recommendation).
- Splitting `@tounsoo/giwa-tokens` into a separate npm package before a non-React consumer requires it.
- Merging any opened PRs (all PRs remain unmerged pending Ben's review).

## Further Notes

- Source specification: Giwa concept Page (`docs/concept.md`, sha256 `b258f635d0dbf1fbf0872c739f1b55619667cf19401a16fceff972ba7608e402`).
- Note on workflow skills: `tounsoo/home` was inaccessible (HTTP 403/404 from repo-scoped `GH_TOKEN`), so Matt Pocock's `skills` and Emil Kowalski's `skills` upstream `SKILL.md` definitions were retrieved directly and followed verbatim.

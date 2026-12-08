# 기와 Giwa: a design system on Todae (concept Page, exported)

Source: https://cursor.com/canvas/store-d04c71eb-46bc-4c99-a5f2-4643aea6131e/0e0e047d-7f7a-4fdb-ab8f-efbafca330ed
Exported as markdown on Dec 7, 2026, 3:00 PM PT. Content is the Page's, unchanged apart from format.

**Summary.** Concept for a full design system built on Todae's parts: layer model with patterns, v0 scope, a separate repo (tounsoo/giwa) that installs Todae's published package, agent-readiness, consumer tooling, measuring Todae as a base, sermon-translator migration, and the questions to grill before code.

> **Recommendation.** Build Giwa as the package `@tounsoo/giwa` in its own repo, `tounsoo/giwa` (decided by Ben), which installs Todae from npm like any outside consumer. It adds the opinionated layer Todae leaves out on purpose: product tokens, thin wrappers with fixed defaults, packaged recipes, a patterns layer, and consumer tooling. Sermon-translator is the first consumer and the measuring stick.

## Naming

토대 (Todae) is the foundation. 기와 (Giwa) are the roof tiles: small, repeatable pieces that only become a roof once they overlap and lock together. That is how a design system turns Todae's parts into product UI. 지붕 (Jibung), the roof itself, was the other candidate. It names the finished thing, while Giwa names the units you build with, which fits a package of components and patterns better.

| Option | What it means | Tradeoff |
|---|---|---|
| `@tounsoo/giwa` (recommended) | One package with subpath exports: `@tounsoo/giwa`, `@tounsoo/giwa/tokens.css`, `@tounsoo/giwa/manifest.json`, later `@tounsoo/giwa/<server-safe-slug>` | One version, one changelog, one install. Tokens can't be installed without React as a peer, but a CSS-only consumer still imports only `tokens.css`. |
| `@tounsoo/giwa` + `@tounsoo/giwa-react` | Tokens and themes split from the React layer | Lets a non-React or token-only consumer take the theme alone, at the cost of two releases to keep in step and a second name to explain. |

Recommendation: one package, `@tounsoo/giwa`. It mirrors Todae, which ships its tokens, schema and CSS as subpaths of `@tounsoo/todae` (`./tokens.json`, `./schema/components.json`, `./todae.css`). Split out `@tounsoo/giwa-tokens` later only if a real non-React consumer shows up. Tooling: the rule core and `giwa` CLI bin live in `@tounsoo/giwa`; linter adapters can ship as subpaths or as `@tounsoo/giwa-oxlint`, `@tounsoo/giwa-biome` and `@tounsoo/giwa-eslint`, plus `@tounsoo/giwa-codemod`. As of Dec 7, 2026, neither `@tounsoo/giwa` nor `@tounsoo/giwa-react` exists on npm.

## Todae today, in facts

From `tounsoo/todae` main at `37a2b2d` (Dec 5, 2026) and sermon-translator `staging` at `58279cc` (Dec 7, 2026).

| Fact | Evidence |
|---|---|
| Todae is built to be a base for other design systems | ARCHITECTURE.md, "What Todae is": a company adds a token package, a few TypeScript declarations and thin wrappers, without forking. |
| Recipes are docs, not exports | ARCHITECTURE.md: a recipe is copyable code in the docs. There are 24 recipe pages, including App shell, Data table, Filter bar, Wizard and Sign-in. |
| Tokens are DTCG 2025.10 in five layers | core, appearance, density, motion, contract (`tokens/resolver.json`). A company builds its own with the `todae-tokens` CLI or `@tounsoo/todae/tokens-builder`. |
| Contrast is APCA | Graphic pairs need Lc 30, text pairs Lc 60. The token build fails a pair below its minimum and suggests a lightness. |
| Machine-readable component metadata exists | 220 `*.meta.ts` files compile to `schema/components.json`: 261 entries across 122 names, each with name, description and props only. |
| Agent-facing docs and tools exist | AGENTS.md with a rule table naming each rule's enforcer; the A2UI guide (en and ko) on the docs site and through the docs MCP; MCP tools such as `get_component`, `get_recipe`, `list_tokens` and `scaffold_design_system`. |
| An agent eval harness exists | `evals/agent-text/ablation`: pre-registered conditions, hidden probes, 18 replicates, a blinded scorecard. |
| Sermon-translator runs on Todae 0.12.1 | 58 files import from `@tounsoo/todae`. `globals.css` is 3,154 lines with 308 `var(--todae-*)` uses and 86 lines with raw px or rem. |

## Layer model

Layers, top to bottom (each builds on the one below):

1. **Product apps**: sermon-translator and later apps: product copy, data, routes
2. **Giwa patterns**: Documented solutions: anatomy, components, microcopy, a11y, responsive, do/don't
3. **Giwa components and blocks**: Opinionated wrappers and packaged recipes, with fixed defaults and content slots
4. **Giwa tokens and themes**: DTCG company resolver on Todae's layers; Giwa-only semantic roles
5. **Todae**: Primitives, hooks, overlay engines, DTCG tokens, token build, APCA checks
6. **Web platform**: Native elements, `<dialog>`, Popover API, CSS anchor positioning

| Layer | Owns | Never owns |
|---|---|---|
| Todae | Behavior, accessibility, positioning, contract tokens, native platform use | Product knowledge, opinionated layout |
| Giwa tokens | Brand and product semantic roles, layout spacing roles, densities, motion presets | Raw values that bypass the token build |
| Giwa components | Defaults, composition of Todae parts, content slots, naming that matches product language | Re-implemented behavior or a11y |
| Giwa patterns | How to solve a recurring product problem across components | New primitives |
| Product | Data, routing, business rules, product copy | Styling around Giwa with raw values |

This is the two-layer model Anvil2 returned to: a stable base plus an opinionated system on top, with AI offsetting the overhead of two layers. The split rule is Todae's own: behavior and accessibility stay in Todae, and opinionated composition goes up a layer.

## Principles

- Compose Todae, never fork it. Every Giwa component renders Todae exports and adds no behavior Todae already has.
- Opinion lives in Giwa. If a need is generic behavior or a11y, it is a Todae issue, not a Giwa workaround.
- Tokens only. Product CSS reads Giwa or Todae tokens. Raw px, rem and color literals fail lint.
- Accessibility-first and APCA. Every Giwa theme passes Todae's APCA pairs in light and dark before release.
- Agent-ready by construction. Every component and pattern ships machine-readable metadata, rules and copyable examples.
- Empirical. Measure agent friction and adoption instead of arguing about it.
- Stable APIs. Deprecate with a shim and a codemod; remove only in a later minor on 0.x.

## v0 scope

### Components and blocks

| Giwa export | Built on | Why v0 |
|---|---|---|
| `GiwaProvider` | `ThemeProvider`, `DensityProvider`, `StringsProvider`, `MotionProvider` | One provider sets the Giwa theme, density, motion and strings (en and ko). |
| `AppShell` | App shell recipe: `Nav`, `Splitter`, `Drawer` | Sermon-translator's `StaffShell.tsx` is 481 lines of its own frame. |
| `PageHeader` | `Text`, `Breadcrumbs`, `Button` | Event and staff pages repeat a title, kicker and actions row. |
| `FormField` | `Field.Group`, `Label.Root`, `useField` | Sermon-translator wrote `FieldLabel.tsx` because the label is `Label.Root`, not `Field.Label`. |
| `FormSection`, `FormActions` | `Fieldset`, `Stack`, `Button` | One primary commit per form, a sermon-translator UX decision from Nov 23. |
| `ConfirmDialog` | `Dialog.Root role="alertdialog"`, `Button variant="critical"` | Sermon-translator has its own `ConfirmDialog.tsx` with a `confirmTone` prop. |
| `DataTable` | Data table recipe: `Table`, `useSelection`, `Toolbar`, `Pagination` | Five sermon-translator pages use `Table.Root` with page-specific classes. |
| `FilterBar` | Filter bar recipe: `Toolbar`, `Menu`, `ChipList` | Search and filter across staff lists. |
| `EmptyState` (opinionated) | Todae `EmptyState` | Fixes title, description and one action layout. |
| `StatusBadge` | `Badge`, status tones | Live, blocked and staging states in the booth and staff lists. |
| `IconButton` | `Button`, `Button.Icon` | Sermon-translator's `ActionIcon.tsx` wraps Lucide in `Button.Icon`. |
| `Toaster` defaults | `createToaster`, `Toast` | Notification pattern needs one configured region. |

### Tokens and theme

- A Giwa company resolver on Todae's five layers, laid out like `examples/fernway/tokens`, built with `todae-tokens build`.
- Giwa layout roles (`giwa.layout.section`, `giwa.layout.page` and so on) so sermon-translator's `--layout-*` aliases (tight, inline, group, section, kicker, card, page) become published tokens.
- Light, dark and system appearance through Todae's `data-appearance`; one Giwa density to start.
- Type roles through `Text.Root` variants, covering sermon-translator's display, headline, title and caption styles in `DESIGN.md`.

### Docs, playground and a11y bar

- Docs: one page per component and per pattern, each with a live example and copyable code.
- Playground: theme editing and DTCG export, reusing Todae's Playground token-package export where it fits.
- A11y bar: APCA Lc 60 text and Lc 30 graphics in every theme; axe-core (already a Todae devDependency) with zero violations per example; keyboard and screen-reader checks for each pattern.

## Patterns layer

A pattern is a documented solution to a recurring product problem. It spans several components and fixes the choices a component can't: order, wording, states and responsive behavior. Todae already documents 24 recipes as copyable code. Giwa patterns go further by adding content, microcopy and usage rules, and by shipping an optional composed component where the composition is stable.

### What every pattern specifies

| Part | Content |
|---|---|
| Anatomy | Named regions and their order, including optional ones. |
| Components | Which Giwa and Todae exports fill each region. |
| Content and microcopy | Title, action labels, error wording, en and ko guidance. |
| A11y behavior | Landmarks, focus moves, announcements, keyboard, APCA pairs. |
| Responsive behavior | What changes at narrow widths, such as a sidebar moving into a drawer. |
| Do and don't | Short rules an agent can check, each tied to a lint rule where possible. |

### v0 and later patterns

| Pattern | Todae starting point | Phase |
|---|---|---|
| Forms and validation | `Form`, `Field`, `Fieldset`; Wizard recipe | v0 |
| Empty, loading and error states | `EmptyState`, `Skeleton`, `Alert`, `ErrorMessage` | v0 |
| Navigation and app shell | App shell recipe | v0 |
| Data tables and lists | Data table recipe | v0 |
| Dialogs and confirmation | `Dialog role="alertdialog"`, `BottomSheet` | v0 |
| Notifications and toasts | `createToaster`, `Toast` | v0 |
| Search and filter | Filter bar and Combobox recipes | v1 |
| Settings | `Fieldset`, `Switch`, `Form` | v1 |
| Onboarding | Product tour recipe, `Coachmark` | v1 |

### How patterns ship, and how agents use them

- Docs page per pattern, in en and ko, following Todae's recipe format.
- Optional composed component only when the composition is stable across products, such as `ConfirmDialog` and `AppShell`. Everything else stays a documented recipe.
- A pattern manifest (`patterns/<id>.json`) with anatomy, component list, rules and links to examples, merged into `manifest.json`.
- A skill per pattern family that an agent loads before building that screen, plus `giwa pattern <id>` in the CLI.

## Repo: separate repo (decided)

> **Decided by Ben: separate repo.** Giwa lives in its own repo, `tounsoo/giwa`, which Ben created as a public, empty repo on Dec 7, 2026 at 2:44 PM PT. His reason: it also tests how Todae works for a repo that doesn't have Todae's base code, so Giwa is a true outside consumer that installs Todae's published package.

Published-only rule (decided by Ben, Dec 7, 2026): Giwa agents use only the installed `@tounsoo/todae` package and Todae's docs and MCP, never Todae's source on GitHub, and they log a `needed-source` event whenever that isn't enough. This rule goes in Giwa's `AGENTS.md`.

### Two-level consumer chain

Todae (published `@tounsoo/todae` on npm) → Giwa (`tounsoo/giwa`: installs Todae from npm, as an outside consumer) → Giwa test app (`tounsoo/giwa-test-app`: installs `@tounsoo/giwa` from npm, as an outside consumer).

Ben also created `tounsoo/giwa-test-app` (public, empty, Dec 7, 2026 at 2:45 PM PT). It is the outside consumer app that installs `@tounsoo/giwa` from npm the way a real product would. It is where the agent-readiness eval builds its sample screens, where the lint preset and `giwa doctor` get proven end to end, and it can surface Giwa gaps the same way Giwa surfaces Todae gaps. The result is a two-level chain: Todae, then Giwa, then the test app.

**Pros of separate repo tounsoo/giwa (decided):**

- Giwa sees only what an outside consumer sees: the published dist, types, README and the docs MCP. Gaps in those surfaces show up instead of being worked around in source.
- Giwa's own release cadence, CI and docs, independent of Todae's docs-stable flow.
- A hard boundary: Giwa can't import Todae internals, so every dependency on Todae is a public API.

**Tradeoffs to manage (the monorepo, rejected, avoided these):**

- A Todae fix Giwa needs is two PRs and a Todae release away, not one atomic PR.
- Giwa tests against the Todae version on npm, not unreleased Todae source through `workspace:*`.
- Giwa sets up its own changesets, CI and agent rules instead of reusing Todae's.

### How a Todae fix that Giwa needs flows through

1. **Giwa logs the gap**: A fitness-log entry with a reproduction against the published Todae version.
2. **Todae issue or PR**: Filed in `tounsoo/todae` with the log entry; a Giwa workaround, if any, is marked temporary.
3. **Todae release**: Changesets on Todae main open a Version Packages PR; merging it publishes to npm.
4. **Giwa bump**: Giwa upgrades `@tounsoo/todae`, removes the workaround, and reruns the paired task to confirm the friction dropped.

### Versioning, updates, linking and CI

| Topic | Proposal |
|---|---|
| Version pinning | Pin `@tounsoo/todae` to an exact version, as sermon-translator does (`0.12.1`). Todae is 0.x, so a minor can break. |
| Dependency updates | Dependabot, grouped and monthly like Todae's own `.github/dependabot.yml`, for npm and Actions. Changesets in `tounsoo/giwa` version and publish `@tounsoo/giwa`. |
| Local linking | For fast iteration on an unreleased Todae fix, link a local Todae build (`pnpm pack` or `file:`), never a `workspace:` link. Record each linked session in the fitness log, and re-verify against the published package before merging, so linking doesn't hide gaps. |
| CI | Giwa CI installs Todae from npm. A second job can test against Todae's latest release to catch breaks early. Giwa runs Todae's `todae-tokens build` on its own resolver, so APCA and layer checks apply. |
| Agent docs from Todae | The published 0.13.0 tarball has `dist`, `schema`, `tokens`, `README.md` and `LICENSE`, and no `llms.txt` or skills. The docs MCP at todae.omsoo.design is the outside agent's other source. |

## Agent-ready Giwa

Agents building products are a primary consumer. Todae already has agent-facing pieces to build on: component metadata, the AGENTS.md rule table, the docs MCP and the A2UI guide.

| Piece | Proposal | Builds on |
|---|---|---|
| Manifest | `@tounsoo/giwa/manifest.json`: props, variants, slots, a11y contract, usage rules, do/don't, pattern links, status | Todae `schema/components.json`, which has name, description and props only |
| Tokens | DTCG with semantic names; every token has `$description` | Todae DTCG 2025.10 tokens and `@tounsoo/todae/tokens.json` |
| Agent docs | `llms.txt`, an `AGENTS.md` rule table for consumers, and skills shipped in the package | Todae AGENTS.md rule table and MCP `get_guide` |
| Giwa's own `AGENTS.md` | Published-only rule (decided by Ben, Dec 7, 2026): Giwa agents use only the installed `@tounsoo/todae` package and Todae's docs and MCP, never Todae's source on GitHub, and log a `needed-source` event whenever that isn't enough | Repo decision: Giwa as an outside consumer |
| Lookup | `giwa` CLI (`giwa info <component>`, `giwa pattern <id>`, `giwa doctor`); an MCP server only if the CLI proves too coarse | Todae docs MCP and `scaffold_design_system` |
| Types | Strict prop unions, no `string` escapes, deprecated props marked `@deprecated` | Todae module augmentation for variants, densities and motions |
| Lint | Errors that name the fix | Todae's custom ESLint and stylelint rules (`eslint/`, `stylelint/`) |
| Examples | One canonical example per component and pattern, tested in CI | Todae docs examples |
| Stability | Semver policy and changelog entries that say what to change | Todae versioning and changesets |

```json
// manifest.json, one component entry (sketch)
{
  "name": "ConfirmDialog",
  "builtOn": ["Dialog.Root", "Button.Root"],
  "slots": ["title", "lede", "confirm", "cancel"],
  "a11y": { "role": "alertdialog", "initialFocus": "cancel" },
  "rules": [
    { "id": "confirm-tone", "do": "Use confirmTone=\"critical\" for irreversible actions." }
  ],
  "patterns": ["dialogs-and-confirmation"],
  "status": "stable"
}
```

### Measuring agent-readiness

- A small eval modeled on Todae's `evals/agent-text/ablation`: pre-registered tasks and rubric, hidden probes, replicates, blinded judging.
- Tasks: 4 to 6 sample screens, such as a settings form, a staff list with filters, a confirm-delete flow and an empty state.
- Conditions: raw Todae, Giwa without agent docs, Giwa with manifest, llms.txt and skills.
- Scores: functional correctness by hidden tests, rule violations counted by the Giwa lint rules, a11y violations by axe-core, and turns or tokens spent.

## Consumer tooling, linter-agnostic

Modeled on what made Anvil2's adoption work: lint rules, codemods, shims and an adoption dashboard. Each tool also guards agents. Ben: "We need more lints as eslint is getting less popular." So no Giwa rule depends on one linter. One rule core feeds thin adapters for Oxlint, Biome and ESLint, and a standalone CLI that needs no linter.

### Linter landscape, Dec 2026

| Tool | Custom rules | Type-aware | Autofix | CSS | Status |
|---|---|---|---|---|---|
| Oxlint | JS plugins with an ESLint-compatible API (ESLint v9+); `createOnce` via `@oxlint/plugins` also runs in ESLint | Built in through tsgolint or tsrs; JS plugins can't use type information yet | Fixes and suggestions supported in JS plugins | No CSS linting (JS/TS only) | JS plugins: alpha |
| Biome | GritQL plugins (JS/TS, CSS, JSON); JS plugins via `@biomejs/runtime/plugin` | Own inference engine, not the TypeScript compiler | GritQL rewrites (`=>`) and JS plugin mutations, safe or unsafe | Yes: built-in CSS lint; GritQL supports `language css` | JS plugins: developer preview |
| ESLint | Mature plugin API, flat config (`eslint.config.js`) since the eslintrc migration; ESLint 10 released Feb 2026 | typescript-eslint | Syntax-aware fixes | Through `@eslint/css` (needs ESLint 9.15+) | Stable |
| stylelint | JS plugins | Not applicable | Autofix for supported rules | Yes; the dedicated CSS linter, with 100+ rules | Stable |

npm weekly downloads, Nov 30 to Dec 6, 2026, compared with the same week in 2025: ESLint 223M (from 70M), Oxlint 58M (from 0.7M), Biome 31M (from 3.9M), stylelint 16M. ESLint is still the largest by far, but Oxlint and Biome are growing much faster. Todae itself uses ESLint 10 and stylelint 17 with custom rules in `eslint/` and `stylelint/`. Sermon-translator lints with ESLint 9.

### Vite+ for the Giwa repo

Ben wants Giwa's own repo on Vite+ (VoidZero's unified toolchain) for the best optimization. Vite+ reached 1.0 on Sep 28, 2026, is MIT-licensed, and the latest npm version is 1.9.0 (Dec 3, 2026). It combines Vite, Rolldown, Vitest, Oxlint, Oxfmt, tsrs, oxc-node, tsdown and Vite Task behind one `vp` CLI, configured in one `vite.config.ts`.

| Job | Vite+ command | Tool inside |
|---|---|---|
| Format, lint, type check | `vp check` | Oxfmt, Oxlint, tsrs |
| Tests | `vp test` | Vitest |
| Library build and declarations | `vp pack` | tsdown; tsrs declaration generation is experimental |
| Monorepo tasks and scripts | `vp run` | Vite Task: caching with automatic input tracking, dependency order, pnpm-style `--filter` |
| Runtime and packages | `vp env`, `vp install` | Node.js and package manager management |

Proposal: Giwa's repo uses Vite+ for lint, format, tests, library build (`vp pack` for `@tounsoo/giwa`) and CI tasks (`vp run --cache`). Lint config lives in the `lint` block of `vite.config.ts`, which Vite+ recommends over `.oxlintrc.json`.

### Lint architecture

Giwa manifest and rule definitions (one source of truth: rule id, what it checks, message that names the fix, optional fix) → linter-agnostic rule core (parses TS/TSX and CSS, runs rules, returns diagnostics with file, range, rule id, message, fix) → outputs:
- Oxlint adapter (first): JS plugin; loads in Oxlint and in Vite+'s vp lint
- Biome adapter: JS plugin, developer preview
- ESLint adapter: flat-config plugin for consumers still on ESLint
- CSS and token checker: in the core; stylelint adapter optional
- `giwa lint` / `giwa doctor`: standalone, no linter needed; always available in CI and to agents

- The core owns rule logic and messages. Each adapter only translates diagnostics into its linter's report and fix format.
- Oxlint ships first: it fits Vite+, which Giwa's own repo uses, and its JS plugin API is ESLint-compatible, so the same plugin can serve ESLint users with `eslintCompatPlugin`.
- Biome follows, since its JS plugins are a developer preview and use Biome's own CST model, not ESLint's.
- ESLint adapter for consumers that stay on ESLint, such as sermon-translator on ESLint 9 today.
- CSS: Oxlint doesn't lint CSS, so CSS and token rules live in the core and run through `giwa lint`. A stylelint adapter is optional for stylelint users; a Biome CSS adapter only if Biome ships.

### Zero-config for Vite+ users?

Not today. Vite+'s lint guide has consumers register a JS plugin under `lint.jsPlugins` in `vite.config.ts` and enable its rules. It exposes the plugin API as `vite-plus/lint/plugins` and tells plugin authors to use it instead of depending on `@oxlint/plugins` directly, so the API matches the bundled Oxlint. I found no documented way for a package to turn its rules on automatically. Giwa can get close: ship an Oxlint JS plugin plus a lint preset object that consumers spread into `lint`, so setup is one import and one spread.

```ts
// consumer vite.config.ts (Vite+)
import { defineConfig } from "vite-plus";
import { giwaLint } from "@tounsoo/giwa/lint/vite-plus";

export default defineConfig({
  lint: { ...giwaLint }, // jsPlugins + rules for @tounsoo/giwa
});
```

### Parity across adapters

- A shared fixture suite: each fixture is a file plus the expected diagnostics (rule id, line, message, fix output).
- Every runner (core CLI, Oxlint, Biome, ESLint, CSS checker) runs the same fixtures in CI; a mismatch fails the build.
- Messages are compared exactly, so every adapter names the same fix.
- Adapters that can't express a rule, such as a type-aware rule in an Oxlint JS plugin, declare it as unsupported, and `giwa doctor` reports the gap.

| Tool | Catches or does | Phase |
|---|---|---|
| Rule core and `giwa lint` | Raw colors or spacing instead of tokens; re-implementing a Giwa component; a Todae primitive where a Giwa component exists; a11y misuse; pattern violations; deprecated APIs. Each message names the fix. | P1 |
| Oxlint adapter (JS plugin) | Same rules in Oxlint and Vite+ `vp lint` | P1 |
| Biome and ESLint adapters | Same rules for Biome and ESLint users | P2 |
| `@tounsoo/giwa-codemod` | Version upgrades and migrating off raw Todae, for example `Label.Root` plus `Field.Group` to `FormField` | P2 |
| Deprecation shims | Old names re-export new ones with a dev warning for one minor | P2 |
| Type-level guards | Closed unions for variants and tones; banned prop combinations as `never` | P1 |
| `giwa` CLI | Scaffold a screen from a pattern; `giwa doctor` checks versions, CSS order, providers and token build | P1 |
| Adoption dashboard | Giwa versus Todae versus local component usage per consumer, lint violations over time, and the Todae-fitness log | P2 |
| CI preset | A reusable workflow consumers drop in: `giwa lint`, their linter with the Giwa adapter, typecheck, axe and `giwa doctor` | P2 |

Sermon-translator is the first consumer for every tool, so each one is proven on real code before another app adopts it.

## Measuring Todae as a base

Building Giwa doubles as an evaluation of how well Todae serves an agent building a design system. Because Giwa is a separate repo, that agent is an outside consumer: it can use only what Todae publishes, which in 0.13.0 is `dist` (JS, types, CSS), `schema/components.json`, `tokens/`, `README.md` and `LICENSE`, plus the docs site and its MCP. It can't see Todae's source, `ARCHITECTURE.md`, tests or repo skills. `tounsoo/todae` is public on GitHub, so Ben decided on Dec 7, 2026 the published-only rule for Giwa agents: use only the installed `@tounsoo/todae` package and Todae's docs and MCP, never Todae's source on GitHub, and log a `needed-source` event whenever that isn't enough. Every time an agent needs Todae source to proceed counts as a Todae gap. The agent logs every unit of work in a fixed schema, so findings are countable and can be compared over time.

```yaml
# todae-fitness/<date>-<task>.md
task: Giwa ConfirmDialog on Dialog.Root
todae_version: 0.13.0        # the published version installed from npm
todae_access: published-only | local-link   # local-link = a locally built Todae was linked
outcome: done | done-with-workaround | blocked
events:
  - kind: stuck | workaround | reimplemented | misread-docs | misread-types | escape-hatch | needed-source
    looked_in: dist types | README | schema | docs site | docs MCP   # published surfaces checked first
    todae_ref: node_modules/@tounsoo/todae/dist/components/Dialog.d.ts
    what: one line
    minutes_lost: 20
    proposed_todae_change: issue or PR title
metrics:
  turns: 0
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 0
```

| Signal | How to measure |
|---|---|
| Friction | Stuck and workaround events per task; minutes lost; agent turns per component |
| Escape hatches | Count of `!important`, raw values, DOM queries or copied Todae code in Giwa |
| Re-implementation | Giwa code that repeats Todae behavior or a11y |
| Doc and type accuracy | Misreads per task, tied to the doc page or type involved |
| Quality | APCA pass rate, axe violations, bundle size added per Giwa component |
| Needed Todae source | Count of `needed-source` events: the agent couldn't proceed from published surfaces. Each is a Todae gap in its published dist, types, README or docs. |
| Published-surface coverage | For each question the agent asked, which published surface answered it: types, schema, README, docs site or MCP |

Baseline: before Giwa starts, log the same schema for one reference task done on Todae alone, and count the friction already visible in sermon-translator (below). Paired measurements worth running: (1) source access versus published-only, where the same Giwa task runs with and without Todae's repo available, and the difference in friction and `needed-source` events shows what the published surfaces fail to convey; (2) a candidate Todae docs or MCP improvement versus the current published surfaces, on two or three Giwa components, comparing friction events and turns. Pre-register tasks and rubric as Todae's agent-text ablation did.

### First-pass Todae gaps found while ideating

| Observation | Where | Kind |
|---|---|---|
| Default strings aren't exported, so the app copies them | `DEFAULT_STRINGS` in `src/providers/strings.ts`; sermon-translator `apps/web/src/lib/locale/todae-strings-en.ts` | Escape hatch |
| No `Field.Label`; the label is `Label.Root` in a `Field.Group` | sermon-translator `components/FieldLabel.tsx` comment | Discoverability |
| App shell exists only as a docs recipe | `apps/docs/app/(en)/recipes/app-shell`; sermon-translator `StaffShell.tsx`, 481 lines | Deliberate: recipe, not export |
| No layout spacing roles; apps alias component spacing tokens | sermon-translator `globals.css` defines seven `--layout-*` steps as aliases such as `--layout-page: var(--todae-space-prose-heading-before)` | Candidate Giwa token layer |
| Button's automatic tooltip relies on Popover API and anchor positioning | sermon-translator `PlainButton.tsx` sets `tooltip={false}` for older phones | Platform tradeoff, by design |
| No icon set | ARCHITECTURE.md "No icon component and no icon set"; sermon-translator `ActionIcon.tsx` | Deliberate |
| No breakpoint token | sermon-translator `StaffNavFrame.tsx`: "raw: breakpoint. Todae has no breakpoint token." Its `STAFF_WIDE_QUERY` is `(min-width: 48rem)`. | Candidate gap |
| Metadata has no slots, a11y contract or usage rules | `src/meta.ts` `ComponentMeta` | Agent-readiness gap |
| Recipes can't be imported or linted | ARCHITECTURE.md "Recipe. ... It is not a package export." | Deliberate; Giwa packages chosen ones |

Agy has not reviewed this list yet, so it reflects only what I found in the repos.

### Flow back to Todae, and cadence

1. **Log per task**: The agent writes one fitness entry per component or task as it finishes.
2. **Triage weekly**: Group entries into deliberate Todae choices, Giwa-layer work and real Todae gaps.
3. **File Todae issues**: Each real gap becomes a Todae issue with the log entry and a reproduction.
4. **Fix, release, bump**: The Todae fix ships in a Todae release; Giwa bumps `@tounsoo/todae` from npm.
5. **Re-measure**: Rerun the paired task on the new published version to confirm the friction dropped.

## Migration for sermon-translator

1. **Upgrade Todae 0.12.1 to 0.13.0**: Separates base upgrades from the Giwa move.
2. **Add @tounsoo/giwa beside Todae**: Import `@tounsoo/giwa/tokens.css` after `@tounsoo/todae/todae.css`; swap to `GiwaProvider`.
3. **Move layout aliases**: Replace the `--layout-*` scale in `globals.css` with Giwa layout roles.
4. **Replace local wrappers**: `FieldLabel`, `ConfirmDialog`, `ActionIcon` and `StaffShell` move to Giwa equivalents, one PR each.
5. **Turn on lint**: `giwa lint` plus the adapter for sermon-translator's linter (ESLint 9 today), first as warnings, then as errors.
6. **Codemod the rest**: Run `@tounsoo/giwa-codemod` for remaining Todae-primitive uses that have a Giwa counterpart.

## Risks

| Risk | Mitigation |
|---|---|
| Giwa re-implements Todae behavior | Rule: compose only. Fitness log flags re-implementation. |
| Two layers slow changes down | A Todae fix Giwa needs waits for a Todae release; batch Giwa's Todae requests weekly. Anvil2 found AI offsets two-layer overhead. |
| Local linking hides outside-consumer gaps | Log linked sessions; verify against the published package before merge. |
| Todae 0.x breaking minors | Pin Todae, upgrade deliberately, codemods for breaks. |
| Opinion drifts from product needs | Sermon-translator as first consumer; patterns reviewed against real screens. |
| Agent metadata goes stale | Manifest generated from source and checked in CI, like Todae's schema job. |
| Tooling cost before value | Ship lint and CLI first; dashboard after the first migration. |
| Oxlint JS plugins are alpha | Keep rule logic in the core; adapter stays thin; `giwa lint` is the fallback path. |
| Biome JS plugins are a developer preview | Ship the Biome adapter in P2 and pin Biome versions. |
| Adapters drift apart | Shared fixture suite in CI; exact message comparison. |

## Phased plan

1. **P0: Grill and decide**: Settle the questions below; write ADRs and a glossary, including an ADR for the separate-repo decision. `tounsoo/giwa` and `tounsoo/giwa-test-app` are created (empty, Dec 7, 2026). Set up `tounsoo/giwa` with `@tounsoo/todae` pinned from npm, its own changesets and Dependabot. Set up `tounsoo/giwa-test-app` as the outside consumer that installs `@tounsoo/giwa` from npm. Set up Vite+ (`vp`) for lint, format, tests, library build and cached CI tasks. Set up the Todae-fitness baseline, published-only.
2. **P1: Foundation**: Repo scaffold on Vite+ (`vp check`, `vp test`, `vp pack`); token resolver built with `todae-tokens`; `GiwaProvider`; manifest v1; rule core, `giwa lint` and `giwa doctor`; Oxlint adapter; shared fixture suite; first components: FormField, ConfirmDialog, PageHeader.
3. **P2: Patterns v0 and first migration**: Six v0 patterns; AppShell, DataTable, EmptyState; Biome and ESLint adapters; sermon-translator migrates; codemods, shims, CI preset, adoption dashboard.
4. **P3: Agent eval and later patterns**: Run the agent-readiness eval; add search and filter, settings, onboarding; feed Todae fixes back.

## Questions for grilling

First-round frontier for a grill-with-docs session, each with a recommended answer. Later rounds follow from these: docs location, versioning policy and pattern component scope.

- [ ] Package name: @tounsoo/giwa or @tounsoo/giwa-react? Recommend @tounsoo/giwa with subpath exports.
- [ ] Is Giwa opinionated about look, or only about composition and patterns? Recommend composition and patterns first, a Giwa theme second.
- [ ] Which recipes become Giwa components, and which stay docs? Recommend only stable compositions.
- [ ] Does Giwa own layout spacing roles, or should Todae add them? Recommend Giwa first, then propose to Todae if generic.
- [ ] Agent surfaces for v0: manifest, llms.txt, skills, CLI. Is an MCP server needed? Recommend CLI first.
- [ ] Which linters must Giwa support at v0? Recommend the standalone `giwa lint` and the Oxlint adapter (it fits Vite+), with Biome and ESLint in P2.
- [ ] Should Giwa's repo use Vite+ for everything, including CI tasks? Recommend yes: `vp check`, `vp test`, `vp pack`, `vp run --cache`.
- [ ] CSS rules: core checker only, or also a stylelint adapter? Recommend core checker first, since Oxlint doesn't lint CSS.
- [ ] Which agent runs the Todae-fitness log, and who triages weekly? Recommend the default coding agent logs, Mike triages.
- [ ] Scope of sermon-translator migration for v0: tokens only, or also wrappers? Recommend tokens plus FieldLabel and ConfirmDialog.

## Sources

- Oxlint JS plugins (alpha, ESLint-compatible API, API support list): https://oxc.rs/docs/guide/usage/linter/js-plugins
- Writing Oxlint JS plugins and eslintCompatPlugin: https://oxc.rs/docs/guide/usage/linter/writing-js-plugins.html
- Faster type-aware linting with tsrs (Nov 17, 2026): https://oxc.rs/blog/2026-11-17-faster-type-aware-linting-with-tsrs
- Biome plugins: GritQL and JavaScript (developer preview): https://biomejs.dev/guides/plugins/
- Biome v2.6: JavaScript plugins (Oct 15, 2026): https://biomejs.dev/blog/biome-v2-6/
- ESLint v10.0.0 released (Feb 6, 2026): https://eslint.org/blog/2026/02/eslint-v10.0.0-released/
- ESLint CSS language plugin: https://github.com/eslint/css
- Language support across Biome, Oxlint, ESLint and stylelint: https://www.ultracite.ai/docs/languages
- Vite+ repository (MIT, bundled tools): https://github.com/voidzero-dev/vite-plus
- Vite+ lint guide and JS plugins: https://viteplus.dev/guide/lint
- Vite+ run and workspace tasks: https://viteplus.dev/guide/run
- Vite+ pack (tsdown, declaration files): https://viteplus.dev/guide/pack
- Cloudflare: Vite+ is now 1.0 (Sep 28, 2026): https://blog.cloudflare.com/voidzero-update/

## Agy collaboration

Agy did not take part in this draft. Ben decided agy work on Giwa runs in a new Antigravity project named "Giwa", and that the project should not be created yet. Agy collaboration starts in the Giwa project once Ben creates it. The first agy task there would be an independent proposal of architecture and scope (the separate repo is already decided), then a check of the Todae gaps list above.

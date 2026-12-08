# Giwa (`@tounsoo/giwa`) Agent Instructions

This repository builds **Giwa** (`@tounsoo/giwa`), an opinionated design system layered on the **Foundation** (`@tounsoo/todae`).

## 1. Published-Only Rule (Mandatory — Decided by Ben, Dec 7, 2026)

**Agents working in `tounsoo/giwa` MUST treat `@tounsoo/todae` strictly as an outside npm consumer:**

- **ALLOWED**: Installed `node_modules/@tounsoo/todae` (dist JS, `.d.ts`, `todae.css`, `tokens/`, `schema/components.json`, `README.md`), the public docs site (`https://todae.omsoo.design`), and the public docs MCP (`https://todae.omsoo.design/api/mcp`).
- **FORBIDDEN**: Reading, cloning, fetching, grepping, or inspecting `tounsoo/todae` source code, tests, `ARCHITECTURE.md`, or skills on GitHub or anywhere outside the installed npm package.
- **LOG EVERY GAP**: Whenever published surfaces are insufficient to proceed or require workarounds, immediately log a `needed-source` (or `workaround`, `stuck`, `misread-docs`, `misread-types`, `escape-hatch`, `reimplemented`) event in `todae-fitness/<YYYY-MM-DD>-<task>.md` following [todae-fitness/SCHEMA.md](./todae-fitness/SCHEMA.md).

## 2. Domain Language & Architecture Guardrails

- Consult [GLOSSARY.md](./GLOSSARY.md) before naming types, **Components**, docs, or tests.
- Consult [docs/adr/](./docs/adr/) before altering repository structure, package boundaries, **Rule Core** / **Linter Adapter** boundaries, or **Token Layer** conventions.
- Consult [CODING_STANDARDS.md](./CODING_STANDARDS.md) for TypeScript, React composition, accessibility, CSS craft, and testing rules.
- **Compose Foundation parts, never fork them**: Every **Giwa** **Component** renders public `@tounsoo/todae` exports and forwards refs/native props. Never re-implement **Foundation** overlay, focus, or selection mechanics.
- **Exact Foundation pin**: Keep `@tounsoo/todae` pinned to an exact version in `package.json` (no `^` or `~`) and merge only after verifying against the published npm package (no unlogged `local-link` sessions).

## 3. Workflow

- Follow Matt Pocock's engineering workflow (`grill-with-docs` -> `to-spec` -> `to-tickets` -> `tdd` -> `diagnosing-bugs` -> `code-review` -> `pr`).
- For visual, animation, and interaction craft, apply Emil Kowalski's `emil-design-eng` standards.
- Work in small, stacked, independently reviewable PRs. Never merge your own PRs.

## 4. Rule Table (Rules and Enforcers)

| Rule                                                                                                                                                                                   | Enforcer                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Format, Oxlint rules, and TypeScript (`tsrs`) strict typecheck with 0 warnings                                                                                                         | `vp check --deny-warnings`                                               |
| Unit, DOM, keyboard, codemod, CLI, and `axe-core` accessibility tests pass                                                                                                             | `vp test`                                                                |
| Library ESM bundle, CLI binary, and `.d.ts` declarations build cleanly                                                                                                                 | `vp pack`                                                                |
| Exact `@tounsoo/todae` pin in `package.json` (no semver range or `workspace:`)                                                                                                         | `giwa doctor` + `tests/repo-hygiene.test.ts`                             |
| DTCG tokens and APCA light/dark contrast pairs pass without drift                                                                                                                      | `vp run --cache tokens:check` (`todae-tokens build --check`)             |
| `manifest.json` covers every exported React **Component**, **Pattern**, and rule                                                                                                       | `vp run --cache manifest:check` (`scripts/generate-manifest.ts --check`) |
| Zero raw colors/px/rem/`!important`, no raw **Foundation** parts where **Giwa** exists, mandatory `IconButton` `aria-label`, critical `ConfirmDialog` tone, single primary form action | `giwa lint` + `vp lint` (Oxlint plugin) + **Fixture Suite** parity       |
| Exact multi-linter diagnostic and autofix parity (**Rule Core**, CLI, Oxlint, ESLint, Biome)                                                                                           | `src/lint/fixtures.test.ts`                                              |
| **Published-Only Rule** compliance & **Todae-Fitness Log** capture                                                                                                                     | `todae-fitness/*.md` + PR `code-review`                                  |
| Two-axis Standards + Spec verification (max 3 rounds before PR)                                                                                                                        | Matt Pocock `code-review` skill                                          |

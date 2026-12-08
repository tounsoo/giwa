# Todae-Fitness Baseline: Published-Surface Audit & Consumer Reference

```yaml
task: P0 baseline audit against published @tounsoo/todae 0.13.0 and concept-Page sermon-translator metrics
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/index.d.ts
    what: DEFAULT_STRINGS is declared in dist/providers/strings.d.ts but not exported from package main entry '.' (confirms concept-Page item)
    minutes_lost: 5
    proposed_todae_change: "Export DEFAULT_STRINGS from @tounsoo/todae so company wrappers extend English defaults without copying keys"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Text.d.ts
    what: TextVariant is a closed union ('label') with no module-augmentation interface unlike ButtonVariants/Densities/Motions (new 0.13.0 finding)
    minutes_lost: 8
    proposed_todae_change: "Add augmentable TextVariants interface to Text.d.ts alongside ButtonVariants, Densities, and Motions"
  - kind: misread-docs
    looked_in: docs MCP
    todae_ref: https://todae.omsoo.design/api/mcp (build_tokens)
    what: todae-tokens build prefixes company tokens with --todae- (e.g., --todae-giwa-layout-page), discovered only by running build_tokens (new 0.13.0 finding)
    minutes_lost: 6
    proposed_todae_change: "Document --todae- prefix for company tokens explicitly in guides/build-on-todae or allow opt-in custom prefix"
  - kind: workaround
    looked_in: docs MCP
    todae_ref: https://todae.omsoo.design/api/mcp (list_recipes, get_docs_page)
    what: MCP responses emit http://localhost:3000/... links in docsUrl and markdown links instead of https://todae.omsoo.design/... (new 0.13.0 finding)
    minutes_lost: 3
    proposed_todae_change: "Configure production base URL (https://todae.omsoo.design) for MCP docsUrl and rendered guide links"
  - kind: needed-source
    looked_in: schema | dist types | docs site | docs MCP
    todae_ref: node_modules/@tounsoo/todae/schema/components.json
    what: Published package omits llms.txt, agent skills, component slot names, and per-part a11y contracts (confirms concept-Page item)
    minutes_lost: 10
    proposed_todae_change: "Ship llms.txt and enrich schema/components.json with slots and a11y contracts in npm tarball"
metrics:
  turns: 4
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 0
```

## Pre-Giwa Sermon-Translator Baseline (from `docs/concept.md`)

- **Todae version in sermon-translator**: `0.12.1`
- **Files importing `@tounsoo/todae`**: `58`
- **Global CSS footprint**: `3,154` lines in `globals.css` (`308` `var(--todae-*)` uses, `86` lines with raw `px`/`rem`, `7` local `--layout-*` aliases)
- **Local wrappers re-invented on top of Todae**: `StaffShell.tsx` (`481` lines), `FieldLabel.tsx`, `ConfirmDialog.tsx`, `ActionIcon.tsx`, `PlainButton.tsx`, `todae-strings-en.ts`, and `5` custom `Table.Root` pages.

## Note on Todae-Alone UI Reference Execution

Per `docs/concept.md` ("log the same schema for one reference task done on Todae alone"), P3's frozen-judge **Agent-Readiness Eval** executes 5 full Todae-alone reference tasks (`Condition A`) on installed `@tounsoo/todae@0.13.0` and logs the resulting turns, type/lint errors, and friction directly against Giwa (`Conditions B & C`).

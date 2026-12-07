# Todae-Fitness Baseline: Planning & Published-Surface Audit

```yaml
task: P0 baseline audit & planning against published @tounsoo/todae 0.13.0
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/index.d.ts
    what: DEFAULT_STRINGS is declared in dist/providers/strings.d.ts but not exported from package main entry '.'
    minutes_lost: 5
    proposed_todae_change: "Export DEFAULT_STRINGS from @tounsoo/todae so company wrappers extend English defaults without copying keys"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Text.d.ts
    what: TextVariant is a closed union ('label') with no module-augmentation interface unlike ButtonVariants/Densities/Motions
    minutes_lost: 8
    proposed_todae_change: "Add augmentable TextVariants interface to Text.d.ts alongside ButtonVariants, Densities, and Motions"
  - kind: misread-docs
    looked_in: docs MCP
    todae_ref: https://todae.omsoo.design/api/mcp (build_tokens)
    what: todae-tokens build prefixes company tokens with --todae- (e.g., --todae-giwa-layout-page) which docs show in CSS output only after running build_tokens
    minutes_lost: 6
    proposed_todae_change: "Document --todae- prefix for company tokens explicitly in guides/build-on-todae or allow opt-in custom prefix"
  - kind: misread-docs
    looked_in: docs MCP
    todae_ref: https://todae.omsoo.design/api/mcp (list_recipes, get_docs_page)
    what: MCP tool responses emit http://localhost:3000/... links in docsUrl and markdown links instead of https://todae.omsoo.design/...
    minutes_lost: 3
    proposed_todae_change: "Configure production base URL (https://todae.omsoo.design) for MCP docsUrl and rendered guide links"
  - kind: needed-source
    looked_in: schema | dist types
    todae_ref: node_modules/@tounsoo/todae/schema/components.json
    what: Published package omits llms.txt, agent skills, component slot names, and per-part a11y contracts
    minutes_lost: 10
    proposed_todae_change: "Ship llms.txt and enrich schema/components.json with slots and a11y contracts in npm tarball"
metrics:
  turns: 4
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 0
```

## Notes

- Verified purely from `@tounsoo/todae@0.13.0` tarball (`registry.npmjs.org`) and `https://todae.omsoo.design/api/mcp`.
- All 9 concept-Page gaps were cross-checked against published artifacts; 4 additional published-surface findings were added above.

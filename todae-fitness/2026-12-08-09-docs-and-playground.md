# Todae-Fitness Log: Hosted Docs & Theme Playground (2026-12-08)

```yaml
# todae-fitness/2026-12-08-09-docs-and-playground.md
task: Build apps/docs static export and --giwa-* Theme Playground for https://giwa.omsoo.design
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: reimplemented
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/color/apca.d.ts & node_modules/@tounsoo/todae/dist/scripts/tokens-builder.d.ts
    what: "@tounsoo/todae/tokens-builder exports buildCompanyTokens and contrast helpers, but transitively depends on node:fs/node:path in Node build scripts and cannot be imported into client components of a Next.js static export. apps/docs/src/lib/apca.ts implements browser-safe OKLCH-to-sRGB and APCA Lc calculations verified within < 0.2 Lc parity against @tounsoo/todae/tokens-builder in tests/docs-tokens-parity.test.ts."
    minutes_lost: 15
    proposed_todae_change: "feat(tokens): expose a browser-safe @tounsoo/todae/color/apca entrypoint with zero Node built-in dependencies"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/EmptyState.d.ts
    what: "EmptyStateTitleAs omits 'h1', requiring standalone pages such as apps/docs/src/app/not-found.tsx to pair EmptyState (titleAs='h2') with a preceding PageHeader (headingLevel='h1') to preserve single-h1 document hierarchy."
    minutes_lost: 5
    proposed_todae_change: "feat(empty-state): allow 'h1' in EmptyStateTitleAs for standalone error/not-found pages"
metrics:
  turns: 1
  lint_or_type_errors_from_todae: 1
  lines_in_giwa_wrapper: 0
```

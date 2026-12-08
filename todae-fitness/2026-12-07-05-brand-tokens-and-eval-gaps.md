# Todae-Fitness Log — Brand Tokens, `--giwa-*` Prefix & Eval Gaps (2026-12-07)

Auditing published `@tounsoo/todae@0.13.0` (`node_modules/@tounsoo/todae` + `https://todae.omsoo.design`) while emitting `--giwa-*` CSS variables, configuring Ceramic Indigo / IBM Plex brand tokens, and triaging outside-consumer eval findings (`tounsoo/giwa-test-app`).

```yaml
# todae-fitness/2026-12-07-05-brand-tokens-and-eval-gaps.md
task: Emit --giwa-* CSS custom properties, brand tokens (hue 258 + IBM Plex), and triage consumer eval findings
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/scripts/tokens/build.js
    what: buildCompanyTokens unconditionally prefixes custom company tokens with --todae-giwa-* and --_todae-giwa-* with no configurable prefix parameter; wrapped buildCompanyTokens in scripts/build-tokens.ts emitting --giwa-* with var(--_giwa-*, var(--_todae-giwa-*, ...)) fallback to preserve ThemeProvider overrides
    minutes_lost: 15
    proposed_todae_change: Add optional companyPrefix / --prefix flag to buildCompanyTokens
  - kind: misread-docs
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Form.d.ts
    what: Form.Root keeps internal aria-invalid validation flags after React state clears via type="button"; requires native form reset event (type="reset" or formRef.current?.reset()) as uncovered by blinded eval cond-c/task-1
    minutes_lost: 10
    proposed_todae_change: Document Form.Root native reset requirement prominently in Form JSDoc and component docs
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Splitter.d.ts
    what: Splitter.Root enforces direct [Panel, Handle, Panel] children, placing focusable Splitter.Handle outside nav and main landmarks and triggering axe-core region violations on standalone shells
    minutes_lost: 12
    proposed_todae_change: Support landmark-friendly Splitter.Handle integration inside panel navigation semantics
metrics:
  turns: 3
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 157
```

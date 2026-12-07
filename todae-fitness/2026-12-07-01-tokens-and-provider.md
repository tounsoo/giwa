# Todae-Fitness Log: P1 Tokens, Provider & Text

```yaml
task: P1 DTCG company tokens, CSS layers, GiwaProvider, locales, and Text wrapper
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types | dist/chunks/strings
    todae_ref: node_modules/@tounsoo/todae/dist/providers/StringsProvider.d.ts
    what: DEFAULT_STRINGS is not exported from @tounsoo/todae '.' so Giwa had to define all 68 English fallback keys cleanly to allow nested locale="en" inside locale="ko"
    minutes_lost: 12
    proposed_todae_change: "Export DEFAULT_STRINGS from @tounsoo/todae main entry"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Text.d.ts
    what: TextVariant ('label') is not module-augmentable; Giwa added textRole prop and @layer giwa classes instead of augmenting Text.Root variants
    minutes_lost: 10
    proposed_todae_change: "Support module augmentation via TextVariants interface on Text.Root"
  - kind: misread-types
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/scripts/tokens-builder.d.ts
    what: todaeTokensRoot exists in dist/scripts/tokens/build.d.ts but is not re-exported by @tounsoo/todae/tokens-builder; resolved via @tounsoo/todae/tokens.json instead
    minutes_lost: 5
    proposed_todae_change: "Re-export todaeTokensRoot from @tounsoo/todae/tokens-builder or document dirname(require.resolve('@tounsoo/todae/tokens.json'))"
metrics:
  turns: 2
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 132
```

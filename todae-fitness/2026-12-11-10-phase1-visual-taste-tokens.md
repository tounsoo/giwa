# Todae-Fitness Log: Phase 1 Visual Taste & Tokens (2026-12-11)

```yaml
# todae-fitness/2026-12-11-10-phase1-visual-taste-tokens.md
task: Phase 1 visual taste & tokens (6/10/16px radii, layered OKLCH shadows, translucent chrome, leading/tracking, layout-stability CSS)
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/providers/themeOverride.d.ts & node_modules/@tounsoo/todae/dist/index.js
    what: "ThemeDimensionValue restricts runtime dimension overrides to unit 'rem' (rejecting 'em' or 'px' at runtime), and ThemeProvider only accepts negative dimension values when the token path contains a 'letter-spacing' segment (so negative overrides on company paths like 'giwa.type.display.tracking' or em-unit tracking fail runtime ThemeProvider validation even though buildCompanyTokens accepts 'em'). Used 'rem' for giwa.surface.chrome-blur (1rem) and documented 'font.letter-spacing.*' alongside 'giwa.type.*.tracking'."
    minutes_lost: 10
    proposed_todae_change: "feat(tokens): allow 'em'/'px' units on non-space dimension overrides and negative values on tracking paths in ThemeProvider"
  - kind: workaround
    looked_in: tokens schema & dist CSS
    todae_ref: node_modules/@tounsoo/todae/tokens/components/button.secondary.json & node_modules/@tounsoo/todae/tokens/components/card.json & node_modules/@tounsoo/todae/dist/todae.css
    what: "button.<variant>.shadow exposes only a single static slot with no hover/active shadow slots and Button's transition-property omits box-shadow; card exposes no hover/interactive surface or shadow slots. Phase 1 applies static control/raised shadows via DTCG overrides and defers stateful hover/press motion enhancements to @layer giwa in Phase 2."
    minutes_lost: 5
    proposed_todae_change: "feat(tokens): add optional state shadow slots (hover/active) to button.<variant> and card"
metrics:
  turns: 1
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 16
```

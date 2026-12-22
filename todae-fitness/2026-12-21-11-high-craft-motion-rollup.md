# Todae-Fitness Log: High-Craft Motion & Primitive Roll-Up Audit

```yaml
task: Audit @tounsoo/todae 0.13.0 against Emil Kowalski 5-pillar high-craft motion & interaction benchmark during Ceramic Slate × Celadon rollout
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist JS | dist types
    todae_ref: node_modules/@tounsoo/todae/dist/overlay/useSnapDrag.d.ts
    what: BottomSheet useSnapDrag dragHeight() hard-clamps upward overdrag via Math.min(Math.max(startHeight - deltaY, 0), maxHeight) with no logarithmic rubber-band damping
    minutes_lost: 10
    proposed_todae_change: "Add logarithmic rubber-band overdrag past maxHeight in useSnapDrag dragHeight() with --todae-sheet-overdrag-limit (0px under prefers-reduced-motion) and velocity-matched spring release"
  - kind: workaround
    looked_in: dist JS | dist types | dist CSS
    todae_ref: node_modules/@tounsoo/todae/dist/components/Toast.d.ts
    what: Toast.Root supports layout='stack' and F8 focus, but has zero pointer swipe-to-dismiss or opposite-direction damped friction handlers
    minutes_lost: 10
    proposed_todae_change: "Add placement-aware pointer swipe-to-dismiss with opposite-direction rubber-band friction and data-swiping / --_toast-swipe-* tokens to Toast.Root"
  - kind: workaround
    looked_in: dist CSS | dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Tabs.d.ts
    what: Todae exports no interruptible FLIP / layout reordering hook for sorted tables/lists and Tabs/SegmentedControl indicators do not retarget mid-flight with spring physics
    minutes_lost: 12
    proposed_todae_change: "Export a headless useInterruptibleLayout hook and upgrade Tabs/SegmentedControl active indicators to interruptible spring geometry transitions"
  - kind: workaround
    looked_in: dist CSS | dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Disclosure.d.ts
    what: Disclosure.Root is standalone (<details> + calc-size(auto, size)) with no grouped Accordion/Disclosure.Group container or split-card tokens; Giwa implemented card-splitting Accordion via CSS :has() in @layer giwa
    minutes_lost: 8
    proposed_todae_change: "Add Disclosure.Group (or Accordion.Root) with --todae-disclosure-group-split-gap and adjacent-sibling corner re-rounding"
  - kind: workaround
    looked_in: dist CSS | tokens/motion
    todae_ref: node_modules/@tounsoo/todae/tokens/motion/standard.json
    what: Popover computes private --_origin, but Tooltip lacks trigger-anchored transform-origin; DTCG motion JSON only exposes cubicBezier while linear() springs appear only in compiled expressive CSS; dist/todae.css has zero backdrop-filter glass surface tokens; Field.TextInput lacks selectOnFocus='stem'
    minutes_lost: 10
    proposed_todae_change: "Wire trigger-anchored origin onto Tooltip, expose linear() DTCG spring preset + --todae-control-motion-press-scale, add opt-in --todae-overlay-backdrop-blur tokens, and add selectOnFocus='stem' on Field.TextInput"
metrics:
  turns: 1
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 54
```

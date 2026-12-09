# Todae-Fitness Log: Wave 3 Navigation, Overlays & Data Display (2026-12-08)

```yaml
# todae-fitness/2026-12-08-08-wave3-navigation-overlays-data-display.md
task: Giwa Wave 3 Navigation, Overlays & Data Display (18 components) + removing src/primitives.ts on @tounsoo/todae
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: misread-types
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/index.d.ts
    what: PopoverNativeProps and TooltipNativeProps are declared in components/Popover.d.ts and components/Tooltip.d.ts JSDoc but not re-exported from @tounsoo/todae root index.d.ts, requiring Giwa wrappers to derive div/span native prop omits locally.
    minutes_lost: 5
    proposed_todae_change: "feat(types): re-export PopoverNativeProps and TooltipNativeProps from @tounsoo/todae root entrypoint"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Coachmark.d.ts
    what: Popover.Root, Coachmark.Root, and Tooltip.Root (when interactive={true}) keep [popover="manual"] elements mounted when closed so restoreFocusRef works, requiring Giwa wrappers to pass hidden={!isOpen || undefined} so closed dialogs stay hidden from JSDOM and axe-core.
    minutes_lost: 5
    proposed_todae_change: "docs(popover): document hidden={!open || undefined} convention when rendering closed [popover='manual'] surfaces in JSDOM tests"
  - kind: misread-types
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Avatar.d.ts
    what: Avatar.Image omits the alt prop and renders alt="" on <img> in the DOM so the parent role="img" wrapper owns the accessible name via Avatar.Root label.
    minutes_lost: 5
    proposed_todae_change: "docs(avatar): clarify that Avatar.Image emits alt='' while inheriting accessible name from Avatar.Root"
metrics:
  turns: 2
  lint_or_type_errors_from_todae: 2
  lines_in_giwa_wrapper: 1904
```

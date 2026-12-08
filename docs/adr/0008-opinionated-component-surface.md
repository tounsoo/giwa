# Opinionated Component Surface Without Pass-Through Re-exports

Wave 3 completes Giwa's opinionated product surface (`61` first-party React components under `@tounsoo/giwa`), retires the temporary `@tounsoo/giwa/primitives` subpath export and `src/primitives.ts`, and leaves `manifest.json#reexportedPrimitives` empty (`[]`).

## Context

[ADR-0006](./0006-single-package-foundation-reexports.md) introduced `src/primitives.ts` and `@tounsoo/giwa/primitives` so early product consumers would not need direct imports from `@tounsoo/todae`. However, exporting raw Foundation compound namespaces (`.Root`, `.Group`, `.Item`, `Alert`, `Drawer`, `Menu`, `Tabs`, `Tooltip`, etc.) alongside Giwa components allowed consumers and examples to bypass Giwa's opinions, naming conventions, localization wiring, and accessible defaults.

## Decision

Across Waves 1–3, Giwa wraps the full product surface cleanly on top of `@tounsoo/todae`:

1. **Wave 1 (Actions, Layout & Surfaces — PR #26)**: Added `Button`, `ButtonGroup`, `Link`, `Stack`, `Grid`, `Card`, `Separator`, and `ScrollArea`.
2. **Wave 2 (Form Controls — PR #27)**: Added `Form`, `TextInput`, `Textarea`, `Select`, `NumberInput`, `Checkbox`, `Switch`, `RadioGroup`, `Slider`, `ToggleGroup`, and `OptionList`.
3. **Wave 3 (Navigation, Overlays, Data Display & Removal — PR #28)**:
   - Added `Tabs`, `Breadcrumbs`, `Pagination`, `Nav`, `Dialog`, `Popover`, `Tooltip`, `Coachmark`, `Badge`, `Avatar`, `Chip`, `Progress`, `Meter`, `DataList`, `Steps`, `Code`, `Kbd`, and `VisuallyHidden`.
   - Migrated all canonical examples onto first-party Giwa components (`Banner`, `Nav`, `Steps`, `Coachmark`).
   - Deleted `src/primitives.ts`, removed `"./primitives"` from `package.json` `exports` and `vite.config.ts`, set `manifest.json#reexportedPrimitives` to `[]`, and re-exported essential `GiwaProvider` contract types (`Appearance`, `Density`, `Motion`, `Strings`, `ThemeColorValue`, `ThemeDimensionValue`, `ThemeFontFamilyValue`, `ThemeOverride`) directly from `@tounsoo/giwa`.

## Consequences

- Product apps consume a cohesive, self-contained design system solely from `@tounsoo/giwa` and `@tounsoo/giwa/styles.css` with zero raw `@tounsoo/todae` component pass-throughs.
- All 61 components appear uniformly in `manifest.json#components`, `giwa info <Component>`, `docs/components/*.md`, and strict TypeScript type-guard tests.
- Rule Core lint guardrails (`giwa/no-raw-todae-primitive`, `giwa/confirm-dialog-tone`, `giwa/icon-button-label`, `giwa/single-primary-action`) remain enforced for consumers migrating off legacy `@tounsoo/todae` code.

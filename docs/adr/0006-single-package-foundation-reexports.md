# Single-Package Foundation Re-exports from `@tounsoo/giwa`

> Superseded by [ADR-0008](./0008-opinionated-component-surface.md) after Waves 1–3 replaced all temporary `@tounsoo/todae` pass-throughs with Giwa's 61-component opinionated surface and removed `./primitives`.

Giwa originally re-exported approved Foundation UI primitives, hooks, formatters, theme utilities, and TypeScript types directly from `@tounsoo/giwa` (and `@tounsoo/giwa/primitives`), while keeping `@tounsoo/todae` pinned as an explicit peer/dependency for `todae.css` cascade ordering and token builds.

## Context

In a standard product application, forcing engineers or coding agents to split imports between `@tounsoo/giwa` (high-level product blocks) and `@tounsoo/todae` (underlying layout, form controls, badges, cards, dialogs, hooks) adds avoidable cognitive friction. At the same time, raw Foundation primitives that Giwa explicitly supersedes must not leak back in under another import path or bypass Giwa's lint guardrails.

## Decision

1. **Public Re-export Boundary ([src/primitives.ts](../../src/primitives.ts) & [src/index.ts](../../src/index.ts))**:
   - Export all Foundation UI component namespaces (`Alert`, `Button`, `Card`, `Dialog`, `Drawer`, `Field`, `Form`, `Menu`, `Popover`, `Tabs`, `Tooltip`, etc.), `GlyphsProvider`, layout components (`Stack`, `Grid`), hooks (`useCombobox`, `useDropzone`, `useHotkey`, `usePopover`, `useTooltip`, etc.), formatters, theme utilities, and non-colliding TypeScript types from `@tounsoo/giwa` and `@tounsoo/giwa/primitives`.
   - Intentionally exclude superseded Foundation primitives/providers: `Text`, `EmptyState`, `Label`, `ThemeProvider`, `DensityProvider`, `MotionProvider`, `StringsProvider`.
   - Alias Foundation's `type Toaster` as `TodaeToaster` so `@tounsoo/giwa`'s `Toaster` component exports without collision.

2. **Linter & Rule Core Guardrail Parity ([src/lint/core/ts-rules.ts](../../src/lint/core/ts-rules.ts))**:
   - Widen `giwa/no-raw-todae-primitive` and `giwa/single-primary-action` checks so anti-patterns imported from `@tounsoo/giwa` (`<Dialog.Root role="alertdialog">`, icon-only `<Button.Root><Button.Icon>`, `<Field.Group> + <Label.Root> + <Field.Root>`, multi-primary `<Form.Root>`) emit the exact same diagnostics as direct `@tounsoo/todae` imports.
   - Safe re-exported primitives without anti-patterns (such as `<Button.Root variant="primary">Save</Button.Root>` or `<Card.Root>`) remain allowed.

3. **Agent Discovery Surfaces (`manifest.json` & `giwa info`)**:
   - Add `reexportedPrimitives` to `manifest.json`, indexed by AST inspection of `src/primitives.ts` and enriched with `@tounsoo/todae/schema/components.json` descriptions and part lists.
   - Extend `giwa info <Name>` (and `--json`) to answer queries for re-exported Foundation primitives cleanly without diluting Giwa's own opinionated `components` list.

## Consequences

- Product apps can import both Giwa components and approved Foundation building blocks from `@tounsoo/giwa`, while importing `@tounsoo/todae/todae.css` first in the cascade order.
- Existing multi-package consumers importing `@tounsoo/todae` directly remain 100% compatible.
- Foundation primitive discovery (`giwa info Button`, `manifest.json#reexportedPrimitives`) stays synchronized via `vp run manifest:check`.

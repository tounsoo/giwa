# Onboarding

Multi-step first-run setup pairing ordered progress steps, dismissible contextual coachmarks, and validated step configuration.

## Anatomy

1. **Page header**: `<PageHeader>` framing initial setup with `<StatusBadge>` readiness state.
2. **Progress indicator**: `<Steps.Root variant="progress">` marking completed steps (`done`), the active step (`current`, setting `aria-current="step"`), and remaining steps (`pending`).
3. **Guided spotlight**: `<Coachmark.Root>` anchored via `targetRef` with `<Coachmark.Title>`, `<Coachmark.Description>`, `<Coachmark.Footer>`, and explicit `<Coachmark.Close>` control (`dismissOnBackdrop={false}` by default).
4. **Step form & actions**: `<FormSection>` + `<FormField>` inputs paired with `<FormActions>` exposing secondary Back and one primary Continue/Finish control.

## Components

- `PageHeader`, `FormSection`, `FormField`, `FormActions` (`@tounsoo/giwa`)
- `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Steps`, `Coachmark`, `Field.TextInput`, `Button.Root`, `Stack.Root` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Keep each `<Steps.Item>` label short and scannable ("Connect broadcast room", "Load glossary", "Launch captions").
- Explain _why_ a highlighted action matters inside `<Coachmark.Description>` in one concise sentence.
- Change the primary `<FormActions>` label cleanly on the final step ("Continue" -> "Complete setup").

## Accessibility

- `<Steps.Root variant="progress">` uses semantic `<ol>`/`<li>` elements and sets `aria-current="step"` on the active step without strike-through styling.
- `<Coachmark.Root>` supports `Escape` dismissal, leaves the highlighted `targetRef` control operable, and restores focus cleanly to `restoreFocusRef` when closed while mounted (`hidden={!tourOpen || undefined}` hides closed `[popover="manual"]` shells from jsdom/AT without breaking close focus restoration).
- Never trap users inside a guided tour: keep the main step form reachable cleanly even after opening or dismissing `<Coachmark>`.

## Responsive behavior

- Progress steps, step form card, and navigation footer sit cleanly in `<Stack.Root gap="spacious">` without horizontal overflow.
- `<Coachmark.Root>` uses Top-Layer anchor positioning with overflow edge indicator arrows (`arrows` enabled by default) so tooltips remain legible inside narrow viewports.

## Do / Don't

- **Do**: Keep `Steps.variant="progress"` for user-driven onboarding flows (reserve `"plan"` for automated execution logs).
- **Do**: Pair `Coachmark.Title` + `Coachmark.Description` + `Coachmark.Close` inside every coachmark so dialog semantics and dismissal always work.
- **Don't**: Set `dismissOnBackdrop={true}` unless stray clicks intentionally abort the tour.
- **Don't**: Stack multiple `variant="primary"` buttons in step navigation footers.

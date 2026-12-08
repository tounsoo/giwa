# Onboarding

Multi-step first-run setup pairing ordered progress steps, dismissible contextual coachmarks, and validated step configuration.

## Anatomy

1. **Page header**: `<PageHeader>` framing initial setup with `<StatusBadge>` readiness state.
2. **Progress indicator**: `<Steps variant="progress" steps={...} />` marking completed steps (`done`), the active step (`current`, setting `aria-current="step"`), and remaining steps (`pending`).
3. **Guided spotlight**: `<Coachmark>` anchored via `targetRef` with `title`, `description`, `footer`, and explicit close button (`dismissOnBackdrop={false}` by default).
4. **Step form & actions**: `<FormSection>` + `<FormField>` inputs paired with `<FormActions>` exposing secondary Back and one primary Continue/Finish control.

## Components

- `Steps`, `Coachmark` (`@tounsoo/giwa`)
- `PageHeader`, `FormSection`, `FormField`, `FormActions`, `TextInput` (`@tounsoo/giwa`)
- `Button`, `Stack`, `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)

## Microcopy

- Keep each step `label` concise and scannable ("Connect broadcast room", "Load glossary", "Launch captions").
- Explain _why_ a highlighted action matters inside `Coachmark`'s `description` in one concise sentence.
- Change the primary `<FormActions>` label cleanly on the final step ("Continue" -> "Complete setup").

## Accessibility

- `<Steps variant="progress">` renders semantic `<ol>`/`<li>` elements and sets `aria-current="step"` on the active step without strike-through styling.
- `<Coachmark>` supports `Escape` dismissal, leaves the highlighted `targetRef` control operable, hides closed overlays from assistive technology while staying mounted, and restores focus cleanly to `restoreFocusRef` on close.
- Never trap users inside a guided tour: keep the main step form reachable cleanly even after opening or dismissing `<Coachmark>`.

## Responsive behavior

- Progress steps, step form card, and navigation footer sit cleanly in `<Stack gap="spacious">` without horizontal overflow.
- `<Coachmark>` uses Top-Layer anchor positioning with overflow edge indicator arrows (`arrows` enabled by default) so tooltips remain legible inside narrow viewports.

## Do / Don't

- **Do**: Keep `Steps variant="progress"` (the default) for user-driven onboarding flows (reserve `"plan"` for automated execution logs).
- **Do**: Provide `title`, `description`, and a concise `closeLabel` on every `<Coachmark>` so dialog semantics and dismissal always work.
- **Don't**: Set `dismissOnBackdrop={true}` unless stray clicks intentionally abort the tour.
- **Don't**: Stack multiple `variant="primary"` buttons in step navigation footers.

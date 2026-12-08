# Settings

Grouped application preferences combining fieldsets, text and select fields, boolean switches, one commit action, and an isolated critical danger zone.

## Anatomy

1. **Page header**: `<PageHeader>` naming the settings surface and showing current draft or saved state via `<StatusBadge>`.
2. **Grouped form sections**: `<Form.Root onSubmit={...}>` containing `<FormSection>` (`Fieldset.Root` + `Fieldset.Legend`) blocks for Workspace Identity (`<FormField>` + `<Field.TextInput>` / `<Field.Select>`) and Live Caption Preferences (`<Switch.Root>`).
3. **Commit footer**: `<FormActions>` exposing strictly one primary `Save settings` button paired with `Reset defaults`.
4. **Danger zone**: Separate `<Card>` below the form triggering `<ConfirmDialog confirmTone="critical">` with `<Toaster>` confirmation feedback.

## Components

- `FormSection`, `FormField`, `FormActions`, `ConfirmDialog`, `Toaster`, `createGiwaToaster` (`@tounsoo/giwa`)
- `Card`, `Button`, `Stack`, `PageHeader`, `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Form`, `Field.TextInput`, `Field.Select`, `Switch`, `Alert` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Name each `<FormSection>` legend after a concrete subsystem ("Workspace Identity", "Caption Automation").
- Label switches cleanly inside `<Switch.Root>` ("Auto-publish verified captions") with side-effect clarity.
- Keep Danger Zone wording explicit and pair irreversible actions with `confirmTone="critical"`.

## Accessibility

- `<FormSection>` wraps related controls in `<fieldset>` + `<legend>` so screen readers announce group context automatically.
- Keep `<Switch.Root>` directly labeled (never double-nested inside a separate `<FormField>` `<label>`) for clean `role="switch"` announcements.
- Validation errors appear both inline (`FormField error`) and in a polite/assertive summary `<Alert.Root>` on submit failure.

## Responsive behavior

- Fields stack vertically inside `<Stack gap="normal">` so labels and helper text stay readable across viewports.
- `<FormActions align="between">` keeps secondary Reset left-aligned and single primary Save right-aligned without wrapping collisions.

## Do / Don't

- **Do**: Keep only one `variant="primary"` submit action inside `<FormActions>` and place destructive reset/delete actions in a separate Danger Zone card.
- **Do**: Always set `confirmTone="critical"` on irreversible confirmation dialogs.
- **Don't**: Nest `<Switch.Root>` inside a duplicate `<label>` element (`FormField`).
- **Don't**: Put irreversible account/archive deletion directly inside form submit buttons.

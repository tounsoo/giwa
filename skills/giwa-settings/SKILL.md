---
name: giwa-settings
description: Compose grouped preferences screens with FormSection fieldsets, FormField inputs/selects, Switch toggles, single primary FormActions, Danger Zone ConfirmDialog, and Toaster feedback.
---

# Settings Skill

Use this pattern for workspace configuration, profile settings, and preference dashboards.

## Steps

1. Wrap settings sections inside `<Form.Root onSubmit={...}>`.
2. Group related controls with `<FormSection legend={...} description={...}>`.
3. Render text/select controls with `<FormField>` wrapping controlled `<Field.TextInput>` and `<Field.Select>`, and boolean toggles with `<Switch.Root checked={...} onCheckedChange={...}>`.
4. Conclude the form with `<FormActions primary={<Button.Root type="submit" variant="primary">...</Button.Root>} secondary={<Button.Root type="reset" variant="secondary">...</Button.Root>} />` (strictly one primary action; wire `<Form.Root onReset={...}>` for Reset controls so Todae clears internal `aria-invalid` state).
5. Place destructive actions in a separate `<Card.Root>` opening `<ConfirmDialog confirmTone="critical">` with `<Toaster>` feedback.
6. Verify validation errors, switch state changes, save toast, dialog focus, and zero `axe-core` violations.

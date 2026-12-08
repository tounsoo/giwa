---
name: giwa-forms-and-validation
description: Build accessible bilingual forms using Giwa FormSection, FormField, FormActions, and Todae Form/Field primitives without triggering single-primary-action or raw-primitive rules.
---

# Forms & Validation Skill

Use this pattern when implementing data-entry forms, profile/workspace editors, or multi-section configuration screens.

## Steps

1. Group related controls in `<FormSection legend="..." description="...">`.
2. Wrap each input (`Field.TextInput`, `Field.Textarea`, `Field.Select`, etc.) in `<FormField label="..." description="..." error={...}>` (placing `required` on the inner input control) so `htmlFor`, `aria-describedby`, and `aria-invalid` wire automatically.
3. Place buttons in `<FormActions secondary={...} primary={...} />` inside `<Form.Root>`:
   - Keep **exactly one** `variant="primary"` / `type="submit"` commit action per form (`giwa/single-primary-action`).
   - Use `<Button.Root type="button" variant="secondary">` for Cancel navigation buttons, and native `<Button.Root type="reset" variant="secondary">` (or invoke `formRef.current?.reset()` via `onClick`) for Reset controls so Todae `Form.Root` clears internal `aria-invalid` validation state cleanly alongside React state.
4. On submit failure, surface inline field `error` strings and a concise summary `Alert.Root tone="critical"` above the first fieldset.
5. Verify with `giwa lint` and `vp test` (`axe-core` 0 violations).

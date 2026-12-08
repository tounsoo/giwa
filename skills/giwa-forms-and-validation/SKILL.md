---
name: giwa-forms-and-validation
description: Build accessible bilingual forms using Giwa Form, FormSection, FormField, TextInput, Textarea, Select, and FormActions without triggering single-primary-action or raw-primitive rules.
---

# Forms & Validation Skill

Use this pattern when implementing data-entry forms, profile/workspace editors, or multi-section configuration screens.

## Steps

1. Group related controls in `<FormSection legend="..." description="...">`.
2. Wrap each input (`<TextInput>`, `<Textarea>`, `<Select>`, `<NumberInput>`) in `<FormField label="..." description="..." error={...}>` (placing `required` on the inner input control) so `htmlFor`, `aria-describedby`, and `aria-invalid` wire automatically.
3. Place buttons in `<FormActions secondary={...} primary={...} />` inside `<Form>`:
   - Keep **exactly one** `variant="primary"` / `type="submit"` commit action per form (`giwa/single-primary-action`).
   - Use `<Button variant="secondary">` for Cancel navigation buttons, and native `<Button type="reset" variant="secondary">` (or invoke `formRef.current?.reset()` via `onClick`) for Reset controls so internal `aria-invalid` validation state clears cleanly alongside React state.
4. On submit failure, surface inline field `error` strings and a concise summary `<Banner tone="critical" title={...} description={...} />` above the first fieldset.
5. Verify with `giwa lint` and `vp test` (`axe-core` 0 violations).

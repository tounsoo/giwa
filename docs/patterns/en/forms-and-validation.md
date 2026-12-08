# Forms & Validation

Standard structure for multi-section forms, inline helper text, accessible validation errors, and single-primary submission controls.

## Anatomy

1. **Page framing**: `<PageHeader>` establishes context and optional status.
2. **Error summary (when invalid on submit)**: Top-level `<Banner tone="critical" title={...} description={...} />` listing actionable errors above the form.
3. **Grouped sections**: One or more `<FormSection>` (`<fieldset>` + `<legend>`) blocks separating logical groups using `--giwa-layout-section`.
4. **Input fields**: `<FormField>` pairing label, optional description, input control (`TextInput` / `Textarea` / `Select`), and inline error message.
5. **Footer actions**: `<FormActions>` placing optional secondary actions alongside one primary commit button.

## Components

- `Form` (`@tounsoo/giwa`) — constraint-validated form container with optional summary and reset support
- `FormSection` (`@tounsoo/giwa`) — semantic fieldset grouping with description
- `FormField` (`@tounsoo/giwa`) — accessible label, description, required indicator, and error binding
- `FormActions` (`@tounsoo/giwa`) — action bar enforcing visual alignment and single primary commit hierarchy
- `Banner` (`@tounsoo/giwa`) — inline critical summary banner (`role="alert"`) on failed submission
- `TextInput`, `Textarea`, `Select`, `Button`, `Stack`, `StatusBadge`, `PageHeader`, `GiwaProvider` (`@tounsoo/giwa`)

## Microcopy

- Field labels use concise noun phrases ("Glossary term", "Target translation").
- Descriptions explain consequences or format constraints rather than repeating the label.
- Error messages state what failed and how to fix it ("Enter a Korean translation before publishing.").
- Submit buttons name the concrete verb ("Save entry", "Publish settings"), avoiding generic "Submit".

## Accessibility

- Every `<FormField>` wires `htmlFor`, `aria-describedby` (description + error), and `aria-invalid` automatically.
- Summary validation `<Banner tone="critical">` uses native `role="alert"` so screen readers announce submission blockers.
- Keyboard submission (`Enter`) triggers validation without moving focus unexpectedly.

## Responsive behavior

- Fields stack vertically inside a single readable column constrained by form section width (`--giwa-layout-section` between sections, `--giwa-layout-group` between fields).
- `<FormActions>` wraps secondary and primary buttons cleanly on narrow screens while keeping the primary commit action clear.

## Do / Don't

- **Do**: Keep exactly one `variant="primary"` / `type="submit"` commit action inside `<Form>` (`giwa/single-primary-action`).
- **Do**: Use `type="reset"` (or invoke `formRef.current?.reset()`) on Reset buttons inside `<Form>` so internal `aria-invalid` state clears alongside React state.
- **Do**: Group related controls with `<FormSection>` rather than `<div>` borders.
- **Don't**: Compose raw `<Field.Group>` + `<Label.Root>` + `<Field.Root>` directly (`giwa/no-raw-todae-primitive`).
- **Don't**: Place two `variant="primary"` buttons in the same `<Form>`.

# FormSection

Groups related form fields inside an accessible `<fieldset>` and `<legend>` using Todae `Fieldset.Root`, `Fieldset.Legend`, and `Stack.Root`.

## Import

```tsx
import { FormField, FormSection } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormSection legend="Team Access" description="Configure permissions for new reviewers.">
  <FormField label="Default role">...</FormField>
</FormSection>
```

## Props

- `legend: ReactNode` (required)
- `description?: ReactNode`
- `children: ReactNode` (required)

# FormField

Accessible form field wrapper wiring Todae `Field.Group`, `Label.Root`, `Field.Root`, `Description.Root`, and `ErrorMessage.Root`.

## Import

```tsx
import { FormField } from "@tounsoo/giwa";
import { Field } from "@tounsoo/todae";
```

## Usage

```tsx
<FormField label="Email" description="Work email address." error={emailError}>
  <Field.TextInput value={email} onChange={(e) => setEmail(e.target.value)} />
</FormField>
```

## Props

- `label: ReactNode` (required)
- `description?: ReactNode`
- `error?: ReactNode` (automatically sets `invalid={true}` and links `aria-describedby`)
- `autoError?: boolean` (default `false`; use inside `<Form.Root>` for constraint validation)
- `id?: string`, `disabled?: boolean`, `invalid?: boolean`, `name?: string`, `customValidity?: string`

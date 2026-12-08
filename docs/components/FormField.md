# FormField

Accessible form field wrapper wiring Todae `Field.Group`, `Label.Root`, `Field.Root`, `Description.Root`, and `ErrorMessage.Root`.

## Import

```tsx
import { FormField, TextInput } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormField label="Email" description="Work email address." error={emailError}>
  <TextInput value={email} onChange={(e) => setEmail(e.target.value)} />
</FormField>
```

## Props

- `label: ReactNode` (required)
- `children: ReactNode` (required; wrap a Giwa field control such as `TextInput`, `Textarea`, `Select`, or `NumberInput`)
- `description?: ReactNode`
- `error?: ReactNode` (automatically sets `invalid={true}` and links `aria-describedby`)
- `autoError?: boolean` (default `false`; use inside `<Form>` for constraint validation)
- `id?: string`, `disabled?: boolean`, `invalid?: boolean`, `name?: string`, `customValidity?: string`

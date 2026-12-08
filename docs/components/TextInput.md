# TextInput

Controlled single-line text input wrapping Todae `Field.TextInput` and optional `Field.Icon` / `Field.Affix` / `Field.Counter` slots cleanly standalone or inside `<FormField>`.

## Import

```tsx
import { FormField, TextInput } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormField label="Glossary term" name="term">
  <TextInput value={term} onValueChange={setTerm} maxLength={80} showCounter required />
</FormField>
```

## Props & Rules

- `value: string` (required) with `onValueChange?: (value: string) => void` and/or `onChange`
- `type?: "text" | "search" | "email" | "url" | "tel" | "password"` (never `"number"`; use [`NumberInput`](./NumberInput.md))
- `leadingIcon?: ReactNode`, `trailingIcon?: ReactNode`, `prefix?: ReactNode`, `suffix?: ReactNode`, `showCounter?: boolean` (default `false`)
- Standalone shell props (`id`, `name`, `disabled`, `invalid`, `customValidity`, `shellClassName`) render a `Field.Root` wrapper automatically when rendered outside `<FormField>`, and forward safely without double-wrapping when nested inside `<FormField>`.

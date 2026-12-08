# Select

Accessible native select dropdown wrapping Todae `Field.Select` with declarative `options` (`group` `<optgroup>` + disabled placeholder) or custom `<option>`/`<optgroup>` `children`.

## Import

```tsx
import { FormField, Select } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormField label="Target language" name="lang">
  <Select
    value={lang}
    onValueChange={setLang}
    placeholder="Choose language"
    options={[
      { value: "ko", label: "Korean", group: "Primary" },
      { value: "en", label: "English", group: "Primary" },
    ]}
  />
</FormField>
```

## Props & Rules

- `value: string` (required) with `onValueChange?: (value: string) => void` and/or `onChange`
- Pass either `options: readonly SelectOption[]` (with optional `placeholder?: string`) OR `children: ReactNode`, never both simultaneously.
- `leadingIcon?: ReactNode` and standalone `Field.Root` shell props when used outside `<FormField>`.

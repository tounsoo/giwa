# RadioGroup

Accessible single-choice radio group wrapping Todae `RadioGroup.Root` and `RadioGroup.Item` from a structured `options` array and mandatory accessible group name.

## Import

```tsx
import { RadioGroup } from "@tounsoo/giwa";
```

## Usage

```tsx
<RadioGroup
  label="Audio source"
  value={source}
  onValueChange={(next) => next && setSource(next)}
  options={[
    { value: "pulpit", label: "Pulpit mic" },
    { value: "board", label: "Main soundboard" },
  ]}
/>
```

## Props & Rules

- `options: readonly RadioOption[]` (required: `{ value, label, disabled? }`; direct `children` disallowed)
- Requires exactly one of `label: ReactNode`, `aria-label: string`, or `aria-labelledby: string`.
- `orientation?: "vertical" | "horizontal"` (default `"vertical"`)
- `value?: string | null`, `defaultValue?: string | null`, `onValueChange?: (value: string | null) => void`, `description?: ReactNode`

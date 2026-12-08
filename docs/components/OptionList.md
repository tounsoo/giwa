# OptionList

Accessible listbox selector wrapping Todae `OptionList.Root`, `OptionList.Option`, and `OptionList.OptionDetail` from structured `options` with single or multiple selection.

## Import

```tsx
import { OptionList } from "@tounsoo/giwa";
```

## Usage

```tsx
<OptionList
  aria-label="Collection scope"
  selectionMode="single"
  value={scope}
  onValueChange={setScope}
  options={[
    { value: "all", label: "All records", detail: "Sermons + glossary" },
    { value: "terms", label: "Glossary terms", detail: "Approved terms" },
  ]}
/>
```

## Props & Rules

- `options: readonly OptionListItem[]` (required: `{ value, label, detail?, disabled? }`; direct `children` disallowed)
- Requires accessible naming via `"aria-label": string` or `"aria-labelledby": string`.
- Discriminated `selectionMode`: `"single"` (`value: string | null`, `onValueChange: (value: string) => void`) vs `"multiple"` (`value: readonly string[]`, `onValueChange: (value: string[]) => void`).

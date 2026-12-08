# Combobox

Searchable single- or multi-select combobox composing Todae `useCombobox`, `Field`, `Popover`, `BottomSheet`, `OptionList`, `LoadingState`, and `ErrorState`.

## Import

```tsx
import { Combobox } from "@tounsoo/giwa";
```

## Usage

```tsx
<Combobox
  label="Target locale"
  options={[
    { value: "ko", label: "Korean" },
    { value: "en", label: "English" },
  ]}
  value={locale}
  onValueChange={setLocale}
/>
```

## Rules & Accessibility

- Supports `selectionMode="single"` (using `Field.TextInput`) and `selectionMode="multiple"` (using `Field.ChipInput`).
- Supports async `loadOptions` with accessible loading indicators and recoverable `ErrorState` retry button, plus creatable options (`allowCreate` + `onCreate`) with localized `strings.createOption`.
- Leaves `role` and `aria-label` unset on `Popover.Root` so `OptionList.Root` owns listbox naming via `getListboxProps()`.

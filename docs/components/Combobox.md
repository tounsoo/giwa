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
/>;

{
  /* Mobile bottom-sheet or responsive auto presentation */
}
<Combobox
  label="Target locale"
  presentation="auto"
  triggerLabel="Choose target locale"
  options={[
    { value: "ko", label: "Korean" },
    { value: "en", label: "English" },
  ]}
  value={locale}
  onValueChange={setLocale}
/>;
```

## Rules & Accessibility

- Supports `selectionMode="single"` (using `Field.TextInput`) and `selectionMode="multiple"` (using `Field.ChipInput`).
- Supports async `loadOptions` with accessible loading indicators and recoverable `ErrorState` retry button, plus creatable options (`allowCreate` + `onCreate`) with localized `strings.createOption`.
- Set `presentation="sheet"` (always mobile sheet) or `presentation="auto"` (switches to Todae `BottomSheet` on narrow viewports); `Combobox` automatically renders a labeled `Button` trigger outside the sheet and moves the `Field` input inside `BottomSheet.Body` named by `<Label.Root>` and `<BottomSheet.Title>`.
- Leaves `role` and `aria-label` unset on `Popover.Root` and `BottomSheet.Root` so `OptionList.Root` and `BottomSheet.Title` own their accessible names.

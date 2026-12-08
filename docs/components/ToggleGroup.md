# ToggleGroup

Grouped toggle button bar wrapping Todae `ToggleGroup.Root` and `ToggleGroup.Item` supporting single or multiple selection from declarative `items`.

## Import

```tsx
import { ToggleGroup } from "@tounsoo/giwa";
```

## Usage

```tsx
<ToggleGroup
  aria-label="Caption density"
  value={mode}
  onValueChange={setMode}
  items={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ]}
/>
```

## Props & Rules

- `items: readonly ToggleGroupItemOption[]` (required: `{ value, label, icon?, disabled?, "aria-label"? }` OR icon-only `{ value, icon, "aria-label", disabled? }`; direct `children` disallowed)
- Requires accessible group naming via `"aria-label": string` or `"aria-labelledby": string`.
- `selectionMode?: "single" | "multiple"` (discriminates `string | null` vs `readonly string[]` values).
- Icon-only `items` enforce `"aria-label"` at compile time.

# Chip

Compact tag chip wrapping Todae `Chip.Root` with tone support and optional localized removal action.

## Import

```tsx
import { Chip } from "@tounsoo/giwa";
```

## Usage

```tsx
<Chip tone="category-2" onRemove={() => removeFilter("sunday")}>
  Sunday Service
</Chip>
```

## Props & Rules

- `children: string` (required string text)
- `tone?: ChipTone` (default `"neutral"`)
- `onRemove?: () => void`, `removeLabel?: string` (defaults to localized `strings.removeChip`), `removeIcon?: ReactNode`, `disabled?: boolean`

# NumberInput

Locale-aware numeric input wrapping Todae `Field.NumberInput` with automatic `GiwaProvider` `locale` default, affixes, and optional increment/decrement stepper buttons.

## Import

```tsx
import { FormField, NumberInput } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormField label="Slide limit" name="limit">
  <NumberInput value={limit} onValueChange={setLimit} min={1} max={10} step={1} stepButtons />
</FormField>
```

## Props & Rules

- `value: number | null` (required; never `NaN`) with `onValueChange?: (value: number | null) => void`
- `min?: number`, `max?: number`, `step?: number`, `largeStep?: number`, `formatOptions?: NumberFormatOptions`
- `locale?: string` defaults automatically to `useGiwa().locale` (`"en"` or `"ko"`).
- `stepButtons?: boolean` (default `false`): renders `Field.Decrement` and `Field.Increment` buttons inside the field shell.
- `leadingIcon?: ReactNode`, `prefix?: ReactNode`, `suffix?: ReactNode`, and standalone shell props when outside `<FormField>`.

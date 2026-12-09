# Meter

Scalar gauge wrapping Todae `Meter.Root` with required numeric `value`, mandatory accessible naming, and optional optimum thresholds (`low`, `high`, `optimum`).

## Import

```tsx
import { Meter } from "@tounsoo/giwa";
```

## Usage

```tsx
<Meter label="Storage quota" value={72} min={0} max={100} high={80} optimum={20} valueLabel="72%" />
```

## Props & Rules

- `value: number` (required) and requires exactly one of `label`, `aria-label`, or `aria-labelledby` (direct `children` disallowed).
- Supports native `<meter>` bounds: `min?: number | string`, `max?: number | string`, `low?: number`, `high?: number`, `optimum?: number`, plus optional `valueLabel?: ReactNode`.

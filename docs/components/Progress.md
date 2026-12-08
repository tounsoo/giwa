# Progress

Native task-completion `<progress>` indicator wrapping Todae `Progress.Root` with mandatory accessible naming and optional header `label` + `valueLabel`.

## Import

```tsx
import { Progress } from "@tounsoo/giwa";
```

## Usage

```tsx
<Progress label="Transcript alignment" value={65} max={100} valueLabel="65%" />
```

## Props & Rules

- Requires exactly one of `label: ReactNode`, `aria-label: string`, or `aria-labelledby: string` (direct `children` disallowed).
- `value?: number | string` (omit for indeterminate sweeping indicator), `max?: number | string`, `valueLabel?: ReactNode`

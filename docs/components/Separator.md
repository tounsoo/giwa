# Separator

Visual or semantic `<hr>` divider wrapping Todae `Separator.Root` with an explicit `decorative` option.

## Import

```tsx
import { Separator } from "@tounsoo/giwa";
```

## Usage

```tsx
<Separator />
<Separator decorative />
```

## Props & Rules

- `decorative?: boolean` (default `false`): sets `aria-hidden={true}` unless an explicit `aria-hidden` value is passed.
- Forwards native `<hr>` props (`className`, `ref`, `aria-hidden`).

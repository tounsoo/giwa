# VisuallyHidden

Screen-reader-only inline `<span>` wrapper built on Todae `VisuallyHidden.Root` with optional `focusable` skip-link reveal.

## Import

```tsx
import { VisuallyHidden } from "@tounsoo/giwa";
```

## Usage

```tsx
<VisuallyHidden focusable>
  <a href="#main">Skip to content</a>
</VisuallyHidden>
```

## Props & Rules

- `focusable?: boolean` (reveals content visually while focused, ideal for skip links)
- Forwards native `<span>` props and refs onto Todae `VisuallyHidden.Root`.

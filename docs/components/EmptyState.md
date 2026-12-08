# EmptyState

Standardized empty view wrapping Todae `EmptyState.Root`, `Icon`, `Title`, `Description`, and singular `action` slot.

## Import

```tsx
import { EmptyState } from "@tounsoo/giwa";
```

## Usage

```tsx
<EmptyState
  title="No matching terms"
  description="Reset active filters or add a new term."
  action={<Button.Root variant="secondary">Clear filters</Button.Root>}
/>
```

## Props & Rules

- `title: ReactNode` (required), `description?: ReactNode`, `icon?: ReactNode`, `action?: ReactNode`, `titleAs?: "h2" | "h3" | "h4" | "h5" | "h6" | "p"` (default `"h2"`).
- Never pass deprecated `actions` (`giwa/no-deprecated-api`).

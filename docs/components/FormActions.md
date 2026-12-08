# FormActions

Structured form footer pairing an optional secondary slot with a single primary commit button (`giwa/single-primary-action`).

## Import

```tsx
import { Button, FormActions } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormActions
  secondary={<Button variant="secondary">Cancel</Button>}
  primary={
    <Button type="submit" variant="primary">
      Save changes
    </Button>
  }
/>
```

## Props

- `primary: ReactNode` (required)
- `secondary?: ReactNode`
- `align?: "start" | "end" | "between"` (default `"end"`)

# FormActions

Structured form footer pairing an optional secondary slot with a single primary commit button (`giwa/single-primary-action`).

## Import

```tsx
import { FormActions } from "@tounsoo/giwa";
import { Button } from "@tounsoo/todae";
```

## Usage

```tsx
<FormActions
  secondary={<Button.Root variant="secondary">Cancel</Button.Root>}
  primary={
    <Button.Root type="submit" variant="primary">
      Save changes
    </Button.Root>
  }
/>
```

## Props

- `primary: ReactNode` (required)
- `secondary?: ReactNode`
- `align?: "start" | "end" | "between"` (default `"end"`)

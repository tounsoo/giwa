# Dialog

Non-destructive modal dialog wrapping Todae `Dialog` parts with locked `role="dialog"`, accessible title/description header, and optional close button and footer.

## Import

```tsx
import { Button, Dialog, Text } from "@tounsoo/giwa";
```

## Usage

```tsx
<Dialog
  open={open}
  onOpenChange={(next) => setOpen(next)}
  title="Workspace Details"
  description="Review room routing settings before going live."
  footer={
    <Button variant="primary" onClick={() => setOpen(false)}>
      Done
    </Button>
  }
>
  <Text textRole="body">Primary channel latency is nominal.</Text>
</Dialog>
```

## Props & Rules

- `title: ReactNode`, `children: ReactNode` (required); `description?: ReactNode`, `footer?: ReactNode`
- `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean, reason: DialogCloseReason) => void`
- `initialFocusRef?: RefObject<HTMLElement | null>`, `restoreFocusRef?: RefObject<HTMLElement | null>`, `aria-label?: string`, `aria-labelledby?: string`
- `showCloseButton?: boolean` (default `true`), `closeLabel?: string` (defaults to `strings.close`), `dismissOnEscape?: boolean` (default `true`), `dismissOnBackdrop?: boolean` (default `true`)
- Locks `role="dialog"` after prop spreads (`ConfirmDialog` owns `alertdialog`).

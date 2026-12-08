# Popover

Floating anchored dialog wrapping Todae `usePopover` and `Popover.Root` with built-in trigger wiring, accessible dialog naming, and Escape/outside dismissal.

## Import

```tsx
import { Popover } from "@tounsoo/giwa";
```

## Usage

```tsx
<Popover triggerLabel="Channel info" title="Caption Channel">
  <Text textRole="body">Synced to Main Sanctuary audio feed.</Text>
</Popover>
```

## Props & Rules

- Choose `triggerLabel: ReactNode` (with optional `triggerVariant`, `triggerAriaLabel`, `triggerDisabled`) OR `renderTrigger: (props: PopoverTriggerWire) => ReactElement`.
- Requires accessible dialog name via `title`, `aria-label`, or `aria-labelledby`.
- Locks `role="dialog"` and keeps closed popovers hidden from assistive technology while staying mounted for `restoreFocusRef`.

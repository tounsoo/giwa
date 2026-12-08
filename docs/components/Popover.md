# Popover

Floating anchored dialog wrapping Todae `usePopover` and `Popover.Root` with built-in trigger wiring, accessible dialog naming, and Escape/outside dismissal.

## Import

```tsx
import { Popover, Text } from "@tounsoo/giwa";
```

## Usage

```tsx
<Popover triggerLabel="Channel info" title="Caption Channel">
  <Text textRole="body">Synced to Main Sanctuary audio feed.</Text>
</Popover>
```

## Props & Rules

- Trigger mode: `triggerLabel: ReactNode` (with optional `triggerVariant?: ButtonVariant`, `triggerAriaLabel?: string`, `triggerClassName?: string`, `triggerDisabled?: boolean`) OR `renderTrigger: (props: PopoverTriggerWire) => ReactElement`.
- Accessible name (mutually exclusive): `title: ReactNode`, `aria-label: string`, or `aria-labelledby: string`.
- Overlay control & focus: `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean, reason: PopoverCloseReason) => void`, `anchorRef?: RefObject<HTMLElement | null>`, `initialFocusRef?: RefObject<HTMLElement | null>`, `restoreFocusRef?: RefObject<HTMLElement | null>`, `enabled?: boolean`, `id?: string`, `haspopup?: PopoverHaspopup` (default `"dialog"`), `arrows?: boolean`, `ref?: Ref<HTMLDivElement>`.
- Locks `role="dialog"` when named and keeps closed popovers hidden from assistive technology while mounted for `restoreFocusRef`.

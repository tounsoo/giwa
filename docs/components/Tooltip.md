# Tooltip

Hover/focus phrasing tooltip and optional interactive tip dialog wrapping Todae `useTooltip` and `Tooltip.Root` with a typed render-prop trigger child.

## Import

```tsx
import { Tooltip } from "@tounsoo/giwa";
```

## Usage

```tsx
<Tooltip content="Keyboard shortcut: Cmd+K">
  {(triggerProps) => <Button {...triggerProps}>Search</Button>}
</Tooltip>
```

## Props & Rules

- `content: ReactNode`, `children: (props: TooltipTriggerWire) => ReactElement` (required)
- `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean, reason: TooltipOpenReason) => void`
- `showDelay?: number`, `hideDelay?: number`, `skipDelay?: number`, `enabled?: boolean`, `id?: string`, `ref?: Ref<HTMLSpanElement>`
- `interactive?: boolean` (when `true`, requires non-blank `aria-label` or `aria-labelledby` and omits closed interactive dialogs cleanly via `hidden`; when `false`, disallows them and renders a non-interactive `role="tooltip"`)
- Keep phrasing content only inside non-interactive tooltips (avoid block elements like `<div>` or `<p>`).

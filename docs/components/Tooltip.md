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
- `interactive?: boolean` (when `true`, requires `aria-label` or `aria-labelledby`; when `false`, bans them)
- Keep phrasing content only inside non-interactive tooltips (avoid block elements like `<div>` or `<p>`).

# ActionMenu

Action dropdown menu composing Todae `Menu` and `Button.Icon` with grouped items, separators, keyboard shortcuts, and critical styling.

## Import

```tsx
import { ActionMenu } from "@tounsoo/giwa";
```

## Usage

```tsx
<ActionMenu
  trigger="Actions"
  items={[
    { id: "edit", label: "Edit details", shortcut: "⌘E", onSelect: handleEdit },
    { type: "separator", id: "sep" },
    { id: "archive", label: "Archive", tone: "critical", onSelect: handleArchive },
  ]}
/>
```

## Rules & Accessibility

- Renders an accessible icon-only trigger button (`aria-label={triggerLabel ?? strings.moreActions}`) when `trigger` is omitted or falsy/whitespace, or a labeled button when `trigger` is provided.
- Supports full `Menu` roving keyboard navigation (`ArrowDown`/`ArrowUp`/`Enter`/`Escape`); `Menu.Content` inherits `aria-labelledby` from `Menu.Trigger` unless overridden by `label` or `triggerLabel`.

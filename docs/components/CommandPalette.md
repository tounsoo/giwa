# CommandPalette

Global keyboard-triggered command launcher composing Todae `Dialog`, `useHotkey`, `Field`, and `Kbd`.

## Import

```tsx
import { CommandPalette } from "@tounsoo/giwa";
```

## Usage

```tsx
<CommandPalette
  commands={[
    {
      id: "new-doc",
      label: "Create workspace",
      group: "Workspace",
      shortcut: ["⌘", "N"],
      onSelect: onCreate,
    },
  ]}
/>
```

## Rules & Accessibility

- Binds `["Meta+K", "Control+K"]` by default via `useHotkey` (override via `shortcut` or pass `null` to disable global binding).
- Implements ARIA `role="combobox"` input paired with `role="listbox"`, `aria-activedescendant`, `ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter` selection, and `Escape` focus restoration.

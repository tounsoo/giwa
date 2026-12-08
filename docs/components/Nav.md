# Nav

Landmark sidebar navigation wrapping Todae `Nav.Root`, `Nav.Group`, `Nav.Item`, `Nav.Link`, and `Nav.Branch` from structured `groups` or flat `items`.

## Import

```tsx
import { Nav } from "@tounsoo/giwa";
```

## Usage

```tsx
<Nav
  aria-label="Workspace navigation"
  groups={[
    {
      id: "workspace",
      label: "Operations",
      items: [
        { id: "glossary", label: "Glossary", href: "#glossary", current: true },
        { id: "queue", label: "Live Queue", href: "#queue" },
      ],
    },
  ]}
/>
```

## Props & Rules

- Mutually exclusive `groups: readonly NavGroupSpec[]` or flat `items: readonly NavLinkItem[]` (direct `children` disallowed)
- Supports nested `children` branches (`branchLabel?`, `defaultOpen?`), `current?: boolean`, `onSelect?: () => void`, and custom `render` links.
- Defaults root `aria-label` to `strings.navigation` when neither `aria-label` nor `aria-labelledby` is supplied.

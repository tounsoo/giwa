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
- Each `NavLinkItem` requires at least one of `href?`, `onSelect?`, `onClick?`, `render?`, or non-empty nested `children` branches (`branchLabel?`, `defaultOpen?`), and supports `current?: boolean`.
- Defaults root `aria-label` to `strings.navigation` when neither `aria-label` nor `aria-labelledby` is supplied.

# Breadcrumbs

Hierarchical navigation trail wrapping Todae `Breadcrumbs.Root`, `Breadcrumbs.Item`, and `Link.Root` from structured `items`.

## Import

```tsx
import { Breadcrumbs } from "@tounsoo/giwa";
```

## Usage

```tsx
<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Sanctuaries", href: "/sanctuaries" },
    { label: "Main Sanctuary" },
  ]}
/>
```

## Props & Rules

- `items: readonly BreadcrumbItem[]` (required: `{ id?, label, href?, current?, onClick?, render? }`; direct `children` disallowed)
- `separator?: string` (custom divider text; skipped by screen readers)
- Returns `null` when `items` is empty; automatically marks the last item `current` unless overridden.

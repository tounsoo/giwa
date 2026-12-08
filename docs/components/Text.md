# Text

Product typography wrapper applying Giwa **Type Roles** over `@tounsoo/todae` `Text.Root` without shadowing native HTML or ARIA `role`.

## Import

```tsx
import { Text } from "@tounsoo/giwa";
```

## Usage

```tsx
<Text textRole="headline">Active Translations</Text>
<Text textRole="headline" as="h1">Primary Page Heading</Text>
<Text textRole="body" tone="muted">Updated 2 minutes ago.</Text>
```

## Props

- `textRole?: "display" | "headline" | "title" | "body" | "label" | "caption"` (default `"body"`)
- `as?: "p" | "span" | "strong" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"`
- `tone?: "default" | "muted" | "accent"`
- `weight?: "regular" | "medium" | "bold"`
- Native HTML props (including `role`) pass through to `Text.Root`.

> Note: Never pass deprecated `variant` (enforced by `giwa/no-deprecated-api`).

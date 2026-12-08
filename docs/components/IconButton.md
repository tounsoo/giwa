# IconButton

Icon-only action button wrapping Todae `Button.Root` and `Button.Icon` with compile-time and lint-enforced `aria-label` and forbidden `children`.

## Import

```tsx
import { IconButton } from "@tounsoo/giwa";
```

## Usage

```tsx
<IconButton
  aria-label="Edit segment"
  icon={<PencilIcon aria-hidden="true" />}
  onClick={handleEdit}
/>
```

## Props & Rules

- `aria-label: string` (required, non-empty, enforced by TypeScript and `giwa/icon-button-label`)
- `icon: ReactNode` (required; passing `children` is forbidden)
- `variant?: "primary" | "secondary" | "ghost" | "critical"` (default `"ghost"`)
- `type?: "button" | "submit" | "reset"` (default `"button"`)

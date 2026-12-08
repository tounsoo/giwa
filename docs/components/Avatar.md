# Avatar

User or entity portrait wrapping Todae `Avatar.Root`, `Avatar.Image`, and `Avatar.Fallback` with automatic initial generation.

## Import

```tsx
import { Avatar } from "@tounsoo/giwa";
```

## Usage

```tsx
<Avatar label="Ada Lovelace" tone="category-1" />
```

## Props & Rules

- `label?: string` sets `role="img"` + accessible name (omit `label` for decorative avatars beside written names; direct `children` disallowed)
- `src?: string`, `srcSet?: string`, `sizes?: string`, `crossOrigin`, `referrerPolicy`, `loading`, `onImageLoad`, `onImageError`, `fallback?: ReactNode`, `tone?: AvatarTone` (default `"neutral"`)
- Size via `--todae-avatar-size` or CSS `inline-size` / `block-size` (no `size` prop).

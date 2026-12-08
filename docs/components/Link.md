# Link

Navigation link wrapping Todae `Link.Root` with safe external navigation attributes.

## Import

```tsx
import { Link } from "@tounsoo/giwa";
```

## Usage

```tsx
<Link href="/settings">Workspace settings</Link>
<Link href="https://giwa.omsoo.design" external>
  Giwa documentation
</Link>
```

## Props & Rules

- `external?: boolean` (default `false`): defaults `target` to `"_blank"` (unless explicitly overridden) and merges `noopener noreferrer` into `rel`.
- Supports Todae `Link.Root` props including `render`, `href`, `target`, `rel`, and `ref`.

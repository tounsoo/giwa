# Badge

Static inline label pill wrapping Todae `Badge.Root` and defaulting to `tone="neutral"`.

## Import

```tsx
import { Badge } from "@tounsoo/giwa";
```

## Usage

```tsx
<Badge tone="info">Beta</Badge>
```

## Props & Rules

- `tone?: BadgeTone` (default `"neutral"`)
- Supports `"neutral"`, alert tones (`info`, `success`, `warning`, `critical`), and Todae category tones.
- Has no ARIA role so it reads naturally inline as part of surrounding text (use `StatusBadge` for standardized operational/workflow statuses).

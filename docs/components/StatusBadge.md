# StatusBadge

Normalized status pill wrapping Todae `Badge.Root` with automatic tone mapping and localized `en`/`ko` default labels.

## Import

```tsx
import { StatusBadge } from "@tounsoo/giwa";
```

## Usage

```tsx
<StatusBadge status="live" />
<StatusBadge status="blocked">Needs audio check</StatusBadge>
```

## Supported Status Keys

`"live" | "staging" | "blocked" | "draft" | "archived" | "info" | "success" | "warning" | "critical"`

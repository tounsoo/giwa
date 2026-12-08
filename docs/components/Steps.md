# Steps

Ordered workflow milestone list wrapping Todae `Steps.Root` and `Steps.Item` with declarative `steps` and opinionated `variant="progress"` default.

## Import

```tsx
import { Steps } from "@tounsoo/giwa";
```

## Usage

```tsx
<Steps
  steps={[
    { id: "connect", label: "Connect broadcast room", status: "done" },
    { id: "glossary", label: "Assign glossary profile", status: "current" },
    { id: "launch", label: "Launch rehearsal mode", status: "pending" },
  ]}
/>
```

## Props & Rules

- `steps: readonly StepItem[]` (required: `{ id?, label, status?, statusLabel? }`; direct `children` disallowed)
- `variant?: "progress" | "plan"` (defaults to `"progress"`; sets `aria-current="step"` on `"current"` step).

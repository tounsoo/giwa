# Button

Action button wrapping Todae `Button.Root`, `Button.Icon`, and `Loader.Root` with safe form defaults (`type="button"`, `variant="secondary"`), icon slots, and accessible `loading` state.

## Import

```tsx
import { Button } from "@tounsoo/giwa";
```

## Usage

```tsx
<Button variant="primary" icon={<PlusIcon />} onClick={handleCreate}>
  New term
</Button>
<Button variant="secondary" loading={isSaving}>
  Save draft
</Button>
```

## Props & Rules

- `children: ReactNode` (required; for icon-only buttons use [`IconButton`](./IconButton.md))
- `variant?: "primary" | "secondary" | "ghost" | "critical"` (default `"secondary"`)
- `type?: "button" | "submit" | "reset"` (default `"button"` when not using `render`)
- `icon?: ReactNode`, `iconPosition?: "start" | "end"` (default `"start"`)
- `loading?: boolean` (default `false`; renders spinner, sets `aria-busy={true}` and `aria-disabled={true}`, suppresses `onClick`, and keeps focusability)
- `render?: (props: ButtonRenderProps) => ReactElement` for polymorphic link/trigger rendering

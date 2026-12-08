# Switch

Accessible toggle switch (`role="switch"`) wrapping Todae `Switch.Root` with optional helper `description` linked via `aria-describedby` outside `<label>`.

## Import

```tsx
import { Switch } from "@tounsoo/giwa";
```

## Usage

```tsx
<Switch
  checked={autoPublish}
  onCheckedChange={setAutoPublish}
  description="Publishes verified translations immediately during broadcast."
>
  Auto-publish verified captions
</Switch>
```

## Props & Rules

- `children: ReactNode` (required switch label rendered inside `Switch.Root`)
- `checked?: boolean`, `defaultChecked?: boolean`, `onCheckedChange?: (checked: boolean) => void`
- `description?: ReactNode`: renders muted caption outside `<label>` and appends its ID to `aria-describedby`.
- Do not double-nest `<Switch>` inside `<FormField>` because Todae `Switch.Root` owns its own `<label>`.

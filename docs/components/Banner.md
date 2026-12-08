# Banner

Inline status banner composing Todae `Alert` parts with semantic tones, optional actions, and bilingual dismissal.

## Import

```tsx
import { Banner } from "@tounsoo/giwa";
```

## Usage

```tsx
<Banner
  tone="warning"
  title="Workspace approaching storage limit"
  description="Archive older sermon recordings to free up space."
  dismissible
  onDismiss={handleDismiss}
/>
```

## Rules & Accessibility

- `Alert.Root` uses `role="status"` for `info`/`success` and `role="alert"` for `warning`/`critical`. Pass `role="none"` for static page-load notices that should not interrupt screen readers.
- When `dismissible` is true, renders `Alert.Close` with `aria-label` defaulting to localized `strings.dismiss`.

# ErrorState

Recoverable failure panel composing Todae `Alert` (`tone="critical"`), `Code`, and a single primary retry action.

## Import

```tsx
import { ErrorState } from "@tounsoo/giwa";
```

## Usage

```tsx
<ErrorState
  title="Could not sync translation glossary"
  description="The translation service timed out."
  errorCode="ERR_TIMEOUT"
  onRetry={refetch}
/>
```

## Rules & Accessibility

- Defaults heading to localized `strings.errorTitle` and retry label to localized `strings.retry`.
- Enforces `tone="critical"` and limits retry to a single primary CTA button, keeping any secondary help control secondary/ghost.

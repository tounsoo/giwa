# LoadingState

Accessible loading placeholder and progress indicator composing Todae `Skeleton`, `Loader`, and `VisuallyHidden`.

## Import

```tsx
import { LoadingState } from "@tounsoo/giwa";
```

## Usage

```tsx
<LoadingState variant="skeleton" lines={3} label="Loading staff directory" />
<LoadingState variant="spinner" inline label="Saving changes" />
```

## Rules & Accessibility

- Renders a `role="status"` live region (`aria-live="polite"`, `aria-busy="true"`).
- In `skeleton` mode, hides visual placeholder bars with `aria-hidden="true"` and announces localized `label ?? strings.loading` via `VisuallyHidden`.
- In `spinner` and `dots` modes, forwards accessible labeling to native `<progress>` (`Loader.Root`).

# Coachmark

Contextual guided tour callout wrapping Todae `Coachmark` parts anchored to `targetRef` with focus restoration, safe backdrop defaults, and localized dismissal.

## Import

```tsx
import { Coachmark } from "@tounsoo/giwa";
```

## Usage

```tsx
<Coachmark
  open={tourOpen}
  onOpenChange={(next) => setTourOpen(next)}
  targetRef={buttonRef}
  restoreFocusRef={buttonRef}
  title="Broadcast room tip"
  description="Keep room codes short so mobile interpreters can join quickly."
  closeLabel="Got it"
/>
```

## Props & Rules

- `targetRef: RefObject<HTMLElement | null>`, `title: ReactNode` (required); `description?: ReactNode`, `footer?: ReactNode`, `children?: ReactNode`
- `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean, reason: CoachmarkCloseReason) => void`
- `initialFocusRef?: RefObject<HTMLElement | null>`, `restoreFocusRef?: RefObject<HTMLElement | null>`, `aria-label?: string`, `arrows?: boolean` (default `true`)
- `dismissOnBackdrop` defaults to `false`, `dismissOnEscape` defaults to `true`, `showCloseButton` defaults to `true`, and `closeLabel` defaults to `strings.close`.

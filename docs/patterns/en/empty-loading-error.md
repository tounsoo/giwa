# Empty, Loading & Error States

Consistent tri-state view handling for asynchronous fetches, permission blocks, and empty collections.

## Anatomy

1. **Header continuity**: `<PageHeader>` stays mounted across loading, error, and empty states so context never flashes away.
2. **Loading state**: `<LoadingState variant="skeleton" lines={3} aria-label={...} />` placeholders with a polite live status label.
3. **Error state**: Inline `<ErrorState title="..." description="..." onRetry={...} />` explaining failure cause and offering a single recovery button (`Retry`).
4. **Empty state**: `<EmptyState>` with clear heading, concise explanation, and primary next step.

## Components

- `LoadingState`, `ErrorState`, `EmptyState` (`@tounsoo/giwa`) — skeleton/spinner loading placeholders, critical retry alert, and actionable empty prompt
- `PageHeader`, `StatusBadge`, `GiwaProvider` (`@tounsoo/giwa`)
- `Stack.Root`, `Button.Root` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Distinguish **first-use empty** ("Add your first glossary term") from **filtered zero-match empty** ("No terms match the active filters" + clear action).
- Error text avoids raw HTTP codes alone; summarize the user-facing impact and recovery option ("Unable to reach translation sync. Retry or check workspace status.").
- Localized chrome defaults come from `useGiwa().strings` (`loading`, `empty`, `retry`, `noResults`).

## Accessibility

- `<LoadingState>` exposes `role="status"`, `aria-live="polite"`, and `aria-busy="true"` without trapping focus.
- `<ErrorState>` uses critical alert semantics (`role="alert"`) and renders a focusable primary retry button.
- `<EmptyState>` sets `titleAs="h2"` or `"h3"` matching the page heading hierarchy.

## Responsive behavior

- `<LoadingState>` skeleton lines occupy fluid inline width with `--giwa-layout-group` stack spacing so layout shifts are minimized when loaded data arrives.
- `<EmptyState>` actions wrap cleanly on small viewports without overflowing horizontally.

## Do / Don't

- **Do**: Keep navigation and `<PageHeader>` visible while content transitions between states.
- **Do**: Offer a clear action (`Clear filters`, `Retry`, `Add term`) whenever users can resolve the state.
- **Don't**: Compose raw `<EmptyState.Root>` primitives (`giwa/no-raw-todae-primitive`) or pass the deprecated `actions` prop (`giwa/no-deprecated-api`).
- **Don't**: Block the entire screen with a modal spinner for inline list loading.

# Empty, Loading & Error States

Consistent tri-state view handling for asynchronous fetches, permission blocks, and empty collections.

## Anatomy

1. **Header continuity**: `<PageHeader>` stays mounted across loading, error, and empty states so context never flashes away.
2. **Loading state**: Layout-shaped `<Skeleton.Root>` placeholders with a polite live status label.
3. **Error state**: Inline `<Alert.Root tone="critical">` explaining failure cause and offering a single recovery button (`Retry`).
4. **Empty state**: `<EmptyState>` with clear heading, concise explanation, and primary next step.

## Components

- `EmptyState` (`@tounsoo/giwa`) — centered prompt with title, description, optional illustration/icon, and action
- `PageHeader`, `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Skeleton.Root`, `Alert.Root`, `Stack.Root`, `Button.Root` (`@tounsoo/todae`)

## Microcopy

- Distinguish **first-use empty** ("Add your first glossary term") from **filtered zero-match empty** ("No terms match the active filters" + clear action).
- Error text avoids raw HTTP codes alone; summarize the user-facing impact and recovery option ("Unable to reach translation sync. Retry or check workspace status.").
- Localized chrome defaults come from `useGiwa().strings` (`loading`, `empty`, `retry`, `noResults`).

## Accessibility

- Loading region exposes `aria-busy="true"` or a polite status announcement without trapping focus.
- Error alerts use `tone="critical"` (`role="alert"`) and place focusable recovery buttons inside `<Alert.Actions>`.
- `<EmptyState>` sets `titleAs="h2"` or `"h3"` matching the page heading hierarchy.

## Responsive behavior

- `<Skeleton.Root>` blocks occupy fluid inline width with stack spacing (`--todae-giwa-layout-group`) so layout shifts are minimized when loaded data arrives.
- `<EmptyState>` actions wrap cleanly on small viewports without overflowing horizontally.

## Do / Don't

- **Do**: Keep navigation and `<PageHeader>` visible while content transitions between states.
- **Do**: Offer a clear action (`Clear filters`, `Retry`, `Add term`) whenever users can resolve the state.
- **Don't**: Import raw `<EmptyState.Root>` from `@tounsoo/todae` (`giwa/no-raw-todae-primitive`) or pass the deprecated `actions` prop (`giwa/no-deprecated-api`).
- **Don't**: Block the entire screen with a modal spinner for inline list loading.

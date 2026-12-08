# Notifications & Toasts

Feedback hierarchy deciding between transient `Toaster` notices, persistent inline `Banner` notices, and inline `StatusBadge` pills.

## Anatomy

1. **Global toast viewport**: One shared `<Toaster toaster={toaster} />` mounted inside `<GiwaProvider>` (`placement="bottom-end"`).
2. **Trigger / action controls**: Non-blocking operations emit ephemeral toasts (`info`, `success`, `warning`, `critical`) with optional single action (`Undo`, `Retry`).
3. **Persistent inline banner**: Critical errors or blocking warnings that users must read while acting live inside `<Banner>` on the page.
4. **Durable record state**: Persistent state tags use `<StatusBadge status={...} />`.

## Components

- `Toaster`, `createGiwaToaster` (`@tounsoo/giwa`) — stable toast store and localized `Toast.Region` renderer
- `Banner`, `StatusBadge`, `PageHeader`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Button.Root`, `Stack.Root` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Toast titles are short completed-verb statements ("Glossary saved", "Sync queued").
- Keep toast descriptions to a single sentence without multi-step instructions; place multi-step guidance in an inline `<Banner>`.
- Optional toast `actionLabel` uses one concrete verb ("Undo", "View log").

## Accessibility

- `<Toaster>` pairs `Toast.Region` polite live updates with localized `Toast.Close` accessible names from `GiwaProvider`.
- Critical persistent blockers remain in `<Banner tone="critical">` so auto-dismissing toasts never hide required recovery steps.
- `<StatusBadge>` relies on text labels plus APCA-checked colors—never color alone.

## Responsive behavior

- Desktop places stacked toasts in the `bottom-end` corner without covering header actions or primary inputs; narrow screens align across viewport width safely.
- Inline `<Banner>` spans container width cleanly with wrapping action controls.

## Do / Don't

- **Do**: Create one toast store via `createGiwaToaster()` outside render and reuse it across the app.
- **Do**: Reserve `<Banner>` for errors/warnings requiring user remediation on the page.
- **Don't**: Instantiate `createGiwaToaster()` inside a component render function.
- **Don't**: Stuff long paragraphs or critical validation checklists into an auto-dismissing toast.

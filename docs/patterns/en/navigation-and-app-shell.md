# Navigation & App Shell

Multi-view workspace architecture with responsive sidebar/drawer switching, skip links, header utilities, and landmark navigation.

## Anatomy

1. **Skip link**: Focusable `<VisuallyHidden.Root focusable>` link jumping straight to `<main tabindex="-1">`.
2. **Global header**: Shell toggle `<IconButton>`, brand title/mark, and compact `headerActions` utility cluster.
3. **Desktop sidebar (`Splitter`)**: Resizable collapsible panel hosting `<Nav.Root>` groups and active link indicators.
4. **Narrow-viewport navigation (`Drawer`)**: Modal drawer opened from the same header trigger with focus trap and focus restoration.
5. **Workspace pane**: Single `<main>` landmark rendering `<PageHeader>` and active route body.

## Components

- `AppShell` (`@tounsoo/giwa`) — responsive shell frame combining skip link, Splitter, Drawer, and toggle control
- `IconButton` (`@tounsoo/giwa`) — mandatory `aria-label` header utilities
- `StatusBadge`, `PageHeader`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Nav.Root`, `Nav.Group`, `Nav.Item`, `Nav.Link` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Navigation group headings use short 1–2 word labels ("Workspace", "Administration").
- Nav item labels match `<PageHeader title>` on the target view for orientation continuity.
- Toggle and drawer labels pull localized defaults (`strings.navigation`, `strings.navigationDrawer`, `strings.resizeNavigation`, `strings.skipToContent`).

## Accessibility

- Desktop collapse button sets `aria-controls` and `aria-expanded`; narrow trigger sets `aria-haspopup="dialog"` and restores focus via `restoreFocusRef` when closed.
- Current route `<Nav.Link>` sets `aria-current="page"`.
- `<IconButton>` controls always carry descriptive `aria-label` values (`giwa/icon-button-label`).

## Responsive behavior

- Above `narrowBreakpoint` (`(min-width: 48rem)`), navigation lives in a resizable `Splitter` panel (`180px–360px` range).
- Below `narrowBreakpoint`, the sidebar unmounts from the split layout and opens inside a `Drawer.Root side="start"` overlay.

## Do / Don't

- **Do**: Compose `Nav.Root` -> `Nav.Group` -> `Nav.Item` -> `Nav.Link` inside `AppShell`'s `sidebar` slot.
- **Do**: Use `<IconButton aria-label="..." icon={...} />` for compact header utilities.
- **Don't**: Nest a second `<main>` element inside `AppShell` children.
- **Don't**: Render icon-only `<Button.Root>` + `<Button.Icon>` directly (`giwa/no-raw-todae-primitive`).

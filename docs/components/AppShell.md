# AppShell

Packaged application frame composing header skip link, sidebar toggle (`IconButton`), collapsible desktop `Splitter`, mobile `Drawer`, and `<main>` focus target.

## Import

```tsx
import { AppShell, Nav, PageHeader } from "@tounsoo/giwa";
```

## Usage

```tsx
<AppShell
  brand="Sermon Console"
  sidebar={
    <Nav
      aria-label="Primary"
      groups={[
        {
          id: "workspace",
          label: "Workspace",
          items: [{ id: "queue", label: "Queue", href: "#queue", current: true }],
        },
      ]}
    />
  }
>
  <PageHeader title="Queue" />
</AppShell>
```

## Props

- `brand: ReactNode` (required): Brand mark/label rendered in the top bar.
- `sidebar: ReactNode` (required): Navigation content placed inside desktop `Splitter.Panel` and narrow-screen `Drawer.Body`.
- `children: ReactNode` (required): Primary page view inside `<main id={mainId} tabIndex={-1}>`.
- `headerActions?: ReactNode`: Right-aligned header controls.
- `narrowBreakpoint?: string` (default `"(min-width: 48rem)"`): Media query switching between desktop `Splitter` and narrow `Drawer`.
- `defaultSidebarWidth?: number` (default `240`), `minSidebarWidth?: number` (default `180`), `maxSidebarWidth?: number` (default `360`), `drawerTitle?: string`.

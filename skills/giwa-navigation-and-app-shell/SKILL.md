---
name: giwa-navigation-and-app-shell
description: Build multi-view workspace shells combining Giwa AppShell, Todae Nav.Root/Nav.Group/Nav.Link, PageHeader, and accessible IconButtons.
---

# Navigation & App Shell Skill

Use this pattern for product workspaces with persistent primary navigation, responsive sidebar/drawer behavior, and header utilities.

## Steps

1. Mount `<AppShell brand="..." sidebar={...} headerActions={...}>` inside `<GiwaProvider>`.
2. Build `sidebar` with Todae `<Nav.Root aria-label="...">` -> `<Nav.Group label="...">` -> `<Nav.Item><Nav.Link aria-current="page" ...>` (note: `Nav` exports `Nav.Group`, not `Nav.List`).
3. Render compact top-bar utilities (notifications, settings, locale switch) inside `headerActions` using `<IconButton aria-label="..." icon={<Svg />} />` (`giwa/icon-button-label`).
4. Do not render another `<main>` inside `AppShell` children; `AppShell` provides `<main id={mainId} tabIndex={-1}>` wired to its focusable skip link.
5. Verify responsive desktop Splitter & mobile Drawer behavior with `axe-core` (0 violations).

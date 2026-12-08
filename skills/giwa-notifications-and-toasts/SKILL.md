---
name: giwa-notifications-and-toasts
description: Coordinate transient Toaster announcements (createGiwaToaster), persistent Banner notices, and StatusBadge indicators following Giwa feedback guidelines.
---

# Notifications & Toasts Skill

Use this pattern to decide between ephemeral toast notifications and persistent inline banners.

## Steps

1. Create **one** stable store outside render via `const toaster = createGiwaToaster()` and mount `<Toaster toaster={toaster} />` once inside `<GiwaProvider>`.
2. Reserve `Toaster` (`info`, `success`, `warning`, `critical`) for transient feedback resulting from a background or non-blocking user action. Put undo or retry buttons cleanly via `actionLabel` / `onAction`.
3. Use `<Banner tone="critical" | "warning" title="..." description="..." />` inline in the view when an issue blocks workflow completion or carries instructions that must remain readable after a few seconds.
4. Reflect durable object state (`live`, `staging`, `blocked`, `draft`) with `<StatusBadge status={...} />`, not a toast.
5. Verify live-region behavior and `axe-core` 0 violations in `en` and `ko`.

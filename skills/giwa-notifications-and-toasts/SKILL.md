---
name: giwa-notifications-and-toasts
description: Coordinate transient Toaster announcements (createGiwaToaster), persistent Alert banners, and StatusBadge indicators following Giwa feedback guidelines.
---

# Notifications & Toasts Skill

Use this pattern to decide between ephemeral toast notifications and persistent inline alerts.

## Steps

1. Create **one** stable store outside render via `const toaster = createGiwaToaster()` and mount `<Toaster toaster={toaster} />` once inside `<GiwaProvider>`.
2. Reserve `Toaster` (`info`, `success`, `warning`, `critical`) for transient feedback resulting from a background or non-blocking user action. Put undo or retry buttons cleanly via `actionLabel` / `onAction`.
3. Use `<Alert.Root tone="critical" | "warning">` inline in the view when an error blocks workflow completion or carries instructions that must remain readable after a few seconds.
4. Reflect durable object state (`live`, `staging`, `blocked`, `draft`) with `<StatusBadge status={...} />`, not a toast.
5. Verify live-region behavior and `axe-core` 0 violations in `en` and `ko`.

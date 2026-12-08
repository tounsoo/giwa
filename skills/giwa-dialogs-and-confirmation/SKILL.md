---
name: giwa-dialogs-and-confirmation
description: Implement destructive and non-destructive confirmation dialogs using Giwa ConfirmDialog, Cancel-first focus, and follow-up Toaster announcements.
---

# Dialogs & Confirmation Skill

Use this pattern whenever deleting, overwriting, revoking, or confirming high-impact actions.

## Steps

1. Render `<ConfirmDialog>` instead of raw `<Dialog.Root role="alertdialog">` (`giwa/no-raw-todae-primitive`).
2. Keep focus on Cancel initially (built-in via `ConfirmDialog`), block outside-backdrop dismissal, and pass `restoreFocusRef` or trigger refs properly when needed.
3. For destructive actions (delete/remove/revoke/destroy), pass `confirmTone="critical"` (`giwa/confirm-dialog-tone`) and avoid vague labels like "Yes"/"OK".
4. Close the dialog and push a confirmation toast via `toaster.add({ tone: "success", title: "..." })`.
5. Run `giwa lint` and keyboard + `axe-core` tests.

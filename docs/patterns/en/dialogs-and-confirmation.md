# Dialogs & Confirmation

Interruptive confirmation workflow guarding destructive or irreversible operations before execution.

## Anatomy

1. **Trigger surface**: Destructive trigger button (`variant="critical"`) or secondary action button opening confirmation.
2. **Confirmation modal**: `<ConfirmDialog>` rendering `Dialog.Root role="alertdialog"`, warning title, clear impact description, safe Cancel action, and explicit Confirm action.
3. **Completion feedback**: Dialog closes on confirm and records outcome via `<Toaster>` (`createGiwaToaster`).

## Components

- `ConfirmDialog` (`@tounsoo/giwa`) — locked `alertdialog` confirmation modal with Cancel-first focus and disabled backdrop dismiss
- `PageHeader`, `Toaster`, `createGiwaToaster`, `GiwaProvider` (`@tounsoo/giwa`)
- `Button.Root`, `Stack.Root` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Title names the exact object and consequence ("Delete sermon archive \"Easter 2026\"?").
- Description states whether the action is permanent or reversible ("Transcript segments and notes cannot be recovered.").
- Confirm button uses a specific verb ("Delete archive", "Revoke token"), never vague "Yes" or "OK".

## Accessibility

- Initial focus starts on the safe **Cancel** button inside `<ConfirmDialog>` to prevent accidental keyboard confirmation.
- Outside-click dismissal is disabled so users cannot lose confirmation context accidentally; `Escape` cancels cleanly.
- Closing returns focus cleanly to the triggering control (`restoreFocusRef` or trigger reference).

## Responsive behavior

- Dialog centers cleanly with comfortable viewport padding on wide screens and scales down inside safe margins on small viewports.
- Long action labels remain side-by-side when space allows and stack cleanly inside `Dialog.Footer` on narrow mobile widths.

## Do / Don't

- **Do**: Pass `confirmTone="critical"` on `<ConfirmDialog>` for destructive actions (`giwa/confirm-dialog-tone`).
- **Do**: Announce outcome via `toaster.add(...)` after closing the dialog.
- **Don't**: Render raw `<Dialog.Root role="alertdialog">` directly (`giwa/no-raw-todae-primitive`).
- **Don't**: Use `confirmTone="primary"` for delete/remove/revoke confirmations.

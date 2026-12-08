# ConfirmDialog

Accessible confirmation alert dialog composing Todae `Dialog.Root role="alertdialog"` with safe initial Cancel focus, async pending states, and localized defaults.

## Import

```tsx
import { ConfirmDialog } from "@tounsoo/giwa";
```

## Usage

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="Delete glossary?"
  description="Existing projects keep past transcripts, but the glossary is removed."
  confirmTone="critical"
  onConfirm={handleDelete}
/>
```

## Rules & Accessibility

- Destructive titles or labels (`Delete`, `Remove`, `삭제`, etc.) require `confirmTone="critical"` (`giwa/confirm-dialog-tone`).
- Never pass deprecated `tone` (`giwa/no-deprecated-api`).
- Backdrop clicks never dismiss an `alertdialog`, and `Escape` restores focus to the trigger.

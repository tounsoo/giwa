# FormDialog

Modal form dialog composing Todae `Dialog` (`role="dialog"`) and `Form.Root` with pending dismissal lock, localized defaults, and single primary submit CTA.

## Import

```tsx
import { FormDialog, FormField, Field } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormDialog
  open={open}
  onOpenChange={setOpen}
  title="Rename workspace"
  submitLabel="Save"
  pending={submitting}
  onSubmit={handleSubmit}
>
  <FormField name="name" label="Workspace name">
    <Field.TextInput value={name} onValueChange={setName} required />
  </FormField>
</FormDialog>
```

## Rules & Accessibility

- Locks `role="dialog"` (use `ConfirmDialog` for destructive `alertdialog` confirmations).
- While `pending` is `true`, sets `aria-busy="true"`, disables Submit/Cancel, and locks `dismissOnEscape={false}` and `dismissOnBackdrop={false}`.
- Includes `<Form.Summary />` and localized fallback button labels (`strings.save` and `strings.cancel`).

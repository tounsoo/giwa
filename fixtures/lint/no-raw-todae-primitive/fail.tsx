import { Button, Dialog, EmptyState, Field, Label } from "@tounsoo/todae";

export function RawUsage() {
  return (
    <div>
      <Dialog.Root role="alertdialog" open={false}>
        <Dialog.Title>Delete?</Dialog.Title>
        <Dialog.Description>Cannot undo.</Dialog.Description>
      </Dialog.Root>
      <Field.Group>
        <Label.Root htmlFor="email">Email</Label.Root>
        <Field.Root id="email">
          <Field.TextInput value="" />
        </Field.Root>
      </Field.Group>
      <Button.Root aria-label="Edit">
        <Button.Icon>*</Button.Icon>
      </Button.Root>
      <EmptyState.Root />
    </div>
  );
}

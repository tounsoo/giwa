import { ConfirmDialog, EmptyState, FormField, IconButton } from "@tounsoo/giwa";
import { Button, Field } from "@tounsoo/todae";

export function GiwaUsage() {
  return (
    <div>
      <ConfirmDialog
        open={false}
        title="Rename item"
        description="Rename this entry."
        onConfirm={() => {}}
      />
      <FormField label="Email">
        <Field.TextInput value="" />
      </FormField>
      <IconButton aria-label="Edit" icon={<span aria-hidden="true">*</span>} />
      <EmptyState title="Empty" />
      <Button.Root variant="secondary">Back</Button.Root>
    </div>
  );
}

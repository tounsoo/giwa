import { FormActions } from "@tounsoo/giwa";
import { Button, Form } from "@tounsoo/todae";

export function SinglePrimaryForm() {
  return (
    <Form.Root onSubmit={() => {}}>
      <FormActions
        secondary={<Button.Root variant="secondary">Save draft</Button.Root>}
        primary={<Button.Root type="submit">Publish</Button.Root>}
      />
    </Form.Root>
  );
}

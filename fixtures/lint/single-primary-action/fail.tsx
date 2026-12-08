import { Button, Form } from "@tounsoo/todae";

export function TwoPrimaryForm() {
  return (
    <Form.Root onSubmit={() => {}}>
      <Button.Root variant="primary">Save draft</Button.Root>
      <Button.Root type="submit">Publish</Button.Root>
    </Form.Root>
  );
}

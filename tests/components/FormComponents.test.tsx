import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Field, Form } from "@tounsoo/todae";
import axe from "axe-core";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { FormActions, FormField, FormSection, GiwaProvider } from "../../src/index";

function ControlledEmailField() {
  const [email, setEmail] = useState("bad");
  return <Field.TextInput type="email" value={email} onValueChange={setEmail} />;
}

function ControlledRequiredName() {
  const [name, setName] = useState("");
  return <Field.TextInput required value={name} onValueChange={setName} />;
}

describe("FormField, FormSection, FormActions", () => {
  it("wires label, description, and standalone error to the input and passes axe-core", async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <GiwaProvider>
        <main>
          <FormSection legend="Account details" description="Used for staff notifications.">
            <FormField
              ref={ref}
              label="Email address"
              name="email"
              description="We never share your email."
              error="Enter a valid address"
            >
              <ControlledEmailField />
            </FormField>
            <FormActions
              secondary={
                <Button.Root type="button" variant="secondary">
                  Reset
                </Button.Root>
              }
              primary={<Button.Root type="submit">Save</Button.Root>}
            />
          </FormSection>
        </main>
      </GiwaProvider>,
    );

    const input = screen.getByLabelText("Email address");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("We never share your email. Enter a valid address");
    expect(screen.getByRole("group", { name: "Account details" })).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("integrates with Todae Form.Root validation scope when no explicit error prop is passed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <GiwaProvider>
        <Form.Root onSubmit={onSubmit}>
          <FormField label="Full name" name="fullName">
            <ControlledRequiredName />
          </FormField>
          <FormActions primary={<Button.Root type="submit">Save</Button.Root>} />
        </Form.Root>
      </GiwaProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("This field is required")).toBeInTheDocument();
  });
});

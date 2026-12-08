import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  Button,
  Form,
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  TextInput,
} from "../../src/index";

function ControlledEmailField() {
  const [email, setEmail] = useState("bad");
  return <TextInput type="email" value={email} onValueChange={setEmail} />;
}

function ControlledRequiredName() {
  const [name, setName] = useState("");
  return <TextInput required value={name} onValueChange={setName} />;
}

describe("FormField, FormSection, FormActions", () => {
  it("wires label, description, standalone error, and align='between' actions with zero axe violations", async () => {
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
            <FormField label="Optional field" description={false}>
              <ControlledRequiredName />
            </FormField>
            <FormActions
              align="between"
              secondary={
                <Button type="button" variant="secondary">
                  Reset
                </Button>
              }
              primary={
                <Button type="submit" variant="primary">
                  Save
                </Button>
              }
            />
          </FormSection>
        </main>
      </GiwaProvider>,
    );

    const input = screen.getByLabelText("Email address");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("We never share your email. Enter a valid address");
    expect(screen.getByLabelText("Optional field")).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("group", { name: "Account details" })).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("integrates with Giwa Form validation scope when no explicit error prop is passed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <GiwaProvider>
        <Form onSubmit={onSubmit}>
          <FormField label="Full name" name="fullName" autoError>
            <ControlledRequiredName />
          </FormField>
          <FormActions
            primary={
              <Button type="submit" variant="primary">
                Save
              </Button>
            }
          />
        </Form>
      </GiwaProvider>,
    );

    const nameInput = screen.getByLabelText("Full name");
    nameInput.focus();
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.getByText("This field is required")).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

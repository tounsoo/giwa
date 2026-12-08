import * as Todae from "@tounsoo/todae";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Badge, Button, Card, GiwaProvider, Stack, useHotkey } from "../src/index";
import * as GiwaIndex from "../src/index";
import * as GiwaPrimitives from "../src/primitives";
import { lintText } from "../src/lint/core/index";

function SampleCardHarness() {
  useHotkey("k", () => {});
  return (
    <Card.Root>
      <Card.Body>
        <Stack.Root gap="normal">
          <Badge.Root tone="info">Ready</Badge.Root>
          <Button.Root variant="primary">Save item</Button.Root>
        </Stack.Root>
      </Card.Body>
    </Card.Root>
  );
}

describe("single-package @tounsoo/giwa Foundation re-exports", () => {
  it("re-exports approved Foundation UI primitives, hooks, and utilities identically", () => {
    expect(GiwaIndex.Button).toBe(Todae.Button);
    expect(GiwaIndex.Card).toBe(Todae.Card);
    expect(GiwaIndex.Dialog).toBe(Todae.Dialog);
    expect(GiwaIndex.Tabs).toBe(Todae.Tabs);
    expect(GiwaIndex.Tooltip).toBe(Todae.Tooltip);
    expect(GiwaIndex.GlyphsProvider).toBe(Todae.GlyphsProvider);
    expect(GiwaIndex.useCombobox).toBe(Todae.useCombobox);
    expect(GiwaIndex.formatDate).toBe(Todae.formatDate);

    expect(GiwaPrimitives.Button).toBe(Todae.Button);
    expect(GiwaPrimitives.Field).toBe(Todae.Field);
    expect(GiwaPrimitives.Form).toBe(Todae.Form);
  });

  it("excludes superseded raw primitives and root providers from src/primitives.ts", () => {
    const exportedKeys = new Set(Object.keys(GiwaPrimitives));
    for (const forbidden of [
      "Text",
      "EmptyState",
      "Label",
      "ThemeProvider",
      "DensityProvider",
      "MotionProvider",
      "StringsProvider",
    ]) {
      expect(exportedKeys.has(forbidden)).toBe(false);
    }

    // Giwa's own superseded exports keep distinct identities on the main entrypoint.
    expect(GiwaIndex.Text).not.toBe(Todae.Text);
    expect(GiwaIndex.EmptyState).not.toBe(Todae.EmptyState);
  });

  it("renders approved Foundation primitives imported solely from @tounsoo/giwa", () => {
    render(
      <GiwaProvider locale="en">
        <SampleCardHarness />
      </GiwaProvider>,
    );
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save item" })).toBeInTheDocument();
  });

  it("enforces raw-primitive and single-primary-action lint rules on @tounsoo/giwa re-exports", () => {
    const rawAlertDialog = lintText(
      `import { Dialog } from "@tounsoo/giwa";
export function Demo() {
  return <Dialog.Root role="alertdialog" open={false}>x</Dialog.Root>;
}
`,
      "src/Demo.tsx",
    );
    expect(rawAlertDialog.map((d) => d.ruleId)).toEqual(["giwa/no-raw-todae-primitive"]);

    const rawIconBtn = lintText(
      `import { Button } from "@tounsoo/giwa";
export function Demo() {
  return <Button.Root aria-label="Edit"><Button.Icon>+</Button.Icon></Button.Root>;
}
`,
      "src/Demo.tsx",
    );
    expect(rawIconBtn.map((d) => d.ruleId)).toEqual(["giwa/no-raw-todae-primitive"]);

    const rawFieldGroup = lintText(
      `import { Field } from "@tounsoo/giwa";
import { Label } from "@tounsoo/todae";
export function Demo() {
  return (
    <Field.Group>
      <Label.Root>Name</Label.Root>
      <Field.Root><Field.TextInput /></Field.Root>
    </Field.Group>
  );
}
`,
      "src/Demo.tsx",
    );
    expect(rawFieldGroup.map((d) => d.ruleId)).toEqual(["giwa/no-raw-todae-primitive"]);

    const multiPrimary = lintText(
      `import { Button, Form } from "@tounsoo/giwa";
export function Demo() {
  return (
    <Form.Root>
      <Button.Root variant="primary">Save</Button.Root>
      <Button.Root type="submit">Apply</Button.Root>
    </Form.Root>
  );
}
`,
      "src/Demo.tsx",
    );
    expect(multiPrimary.map((d) => d.ruleId)).toEqual(["giwa/single-primary-action"]);

    const safePrimitives = lintText(
      `import { Button, Card, Dialog } from "@tounsoo/giwa";
export function Demo() {
  return (
    <Card.Root>
      <Card.Body>
        <Button.Root variant="primary">Create</Button.Root>
        <Dialog.Root open={false}>Modal content</Dialog.Root>
      </Card.Body>
    </Card.Root>
  );
}
`,
      "src/Demo.tsx",
    );
    expect(safePrimitives).toEqual([]);
  });
});

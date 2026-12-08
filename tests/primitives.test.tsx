import * as Todae from "@tounsoo/todae";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Badge, Button, ButtonGroup, Card, GiwaProvider, Stack, useHotkey } from "../src/index";
import * as GiwaIndex from "../src/index";
import * as GiwaPrimitives from "../src/primitives";
import { lintText } from "../src/lint/core/index";

function SampleCardHarness() {
  useHotkey("k", () => {});
  return (
    <Card>
      <Stack gap="normal">
        <Badge.Root tone="info">Ready</Badge.Root>
        <Button variant="primary">Save item</Button>
      </Stack>
    </Card>
  );
}

describe("single-package @tounsoo/giwa Foundation re-exports", () => {
  it("re-exports approved Foundation UI primitives, hooks, and utilities identically", () => {
    expect(GiwaIndex.Dialog).toBe(Todae.Dialog);
    expect(GiwaIndex.Tabs).toBe(Todae.Tabs);
    expect(GiwaIndex.Tooltip).toBe(Todae.Tooltip);
    expect(GiwaIndex.Badge).toBe(Todae.Badge);
    expect(GiwaIndex.GlyphsProvider).toBe(Todae.GlyphsProvider);
    expect(GiwaIndex.useCombobox).toBe(Todae.useCombobox);
    expect(GiwaIndex.formatDate).toBe(Todae.formatDate);

    expect(GiwaPrimitives.Tabs).toBe(Todae.Tabs);
    expect(GiwaPrimitives.Alert).toBe(Todae.Alert);
    expect(GiwaPrimitives.Dialog).toBe(Todae.Dialog);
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
      "Button",
      "ButtonGroup",
      "Card",
      "Grid",
      "Link",
      "ScrollArea",
      "Separator",
      "Stack",
      "Checkbox",
      "Description",
      "ErrorMessage",
      "Field",
      "Fieldset",
      "Form",
      "OptionList",
      "RadioGroup",
      "Slider",
      "Switch",
      "ToggleGroup",
    ]) {
      expect(exportedKeys.has(forbidden)).toBe(false);
    }

    // Giwa's own wrapped/superseded exports keep distinct identities on the main entrypoint.
    expect(GiwaIndex.Text).not.toBe(Todae.Text);
    expect(GiwaIndex.EmptyState).not.toBe(Todae.EmptyState);
    expect(GiwaIndex.Button).not.toBe(Todae.Button);
    expect(GiwaIndex.ButtonGroup).toBe(ButtonGroup);
    expect(GiwaIndex.ButtonGroup).not.toBe(Todae.Button.Group);
    expect(GiwaIndex.Card).not.toBe(Todae.Card);
    expect(GiwaIndex.Stack).not.toBe(Todae.Stack);
    expect(GiwaIndex.Grid).not.toBe(Todae.Grid);
    expect(GiwaIndex.Link).not.toBe(Todae.Link);
    expect(GiwaIndex.Separator).not.toBe(Todae.Separator);
    expect(GiwaIndex.ScrollArea).not.toBe(Todae.ScrollArea);
    expect(GiwaIndex.Form).not.toBe(Todae.Form);
    expect(GiwaIndex.TextInput).not.toBe(Todae.Field.TextInput);
    expect(GiwaIndex.Textarea).not.toBe(Todae.Field.Textarea);
    expect(GiwaIndex.Select).not.toBe(Todae.Field.Select);
    expect(GiwaIndex.NumberInput).not.toBe(Todae.Field.NumberInput);
    expect(GiwaIndex.Checkbox).not.toBe(Todae.Checkbox);
    expect(GiwaIndex.Switch).not.toBe(Todae.Switch);
    expect(GiwaIndex.RadioGroup).not.toBe(Todae.RadioGroup);
    expect(GiwaIndex.Slider).not.toBe(Todae.Slider);
    expect(GiwaIndex.ToggleGroup).not.toBe(Todae.ToggleGroup);
    expect(GiwaIndex.OptionList).not.toBe(Todae.OptionList);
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
      `import { Button } from "@tounsoo/todae";
export function Demo() {
  return <Button.Root aria-label="Edit"><Button.Icon>+</Button.Icon></Button.Root>;
}
`,
      "src/Demo.tsx",
    );
    expect(rawIconBtn.map((d) => d.ruleId)).toEqual(["giwa/no-raw-todae-primitive"]);

    const rawFieldGroup = lintText(
      `import { Field, Label } from "@tounsoo/todae";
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
    <Form>
      <Button variant="primary">Save</Button>
      <Button type="submit">Apply</Button>
    </Form>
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
    <Card>
      <Button variant="primary">Create</Button>
      <Dialog.Root open={false}>Modal content</Dialog.Root>
    </Card>
  );
}
`,
      "src/Demo.tsx",
    );
    expect(safePrimitives).toEqual([]);
  });
});

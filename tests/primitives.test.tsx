import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as Todae from "@tounsoo/todae";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Badge, Button, Card, GiwaProvider, Stack } from "../src/index";
import * as GiwaIndex from "../src/index";
import { lintText } from "../src/lint/core/index";
import { isRecord } from "./helpers";

const ROOT = resolve(import.meta.dirname, "..");

describe("opinionated @tounsoo/giwa surface (zero Todae pass-throughs)", () => {
  it("removes src/primitives.ts and ./primitives subpath from package.json", () => {
    expect(existsSync(resolve(ROOT, "src/primitives.ts"))).toBe(false);

    const pkgRaw: unknown = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
    expect(isRecord(pkgRaw)).toBe(true);
    if (isRecord(pkgRaw) && isRecord(pkgRaw["exports"])) {
      expect(pkgRaw["exports"]["./primitives"]).toBeUndefined();
    }
  });

  it("excludes all raw Foundation pass-through UI namespaces, hooks, and utilities from src/index.ts", () => {
    const exportedKeys = new Set(Object.keys(GiwaIndex));
    for (const removed of [
      "Alert",
      "Attachment",
      "BottomSheet",
      "Calendar",
      "ChipList",
      "CodeBlock",
      "ColorPicker",
      "Contents",
      "Conversation",
      "Description",
      "Disclosure",
      "Drawer",
      "Drilldown",
      "ErrorMessage",
      "Field",
      "Fieldset",
      "GlyphsProvider",
      "Label",
      "Loader",
      "Menu",
      "Mention",
      "MentionText",
      "Message",
      "Prose",
      "Skeleton",
      "Splitter",
      "Table",
      "ThemeProvider",
      "DensityProvider",
      "MotionProvider",
      "StringsProvider",
      "Toast",
      "Toolbar",
      "Tree",
      "formatDate",
      "useCombobox",
      "useDropzone",
      "useHotkey",
      "usePopover",
      "useTooltip",
    ]) {
      expect(exportedKeys.has(removed), `Unexpected pass-through export: ${removed}`).toBe(false);
    }

    // All Giwa Wave 1-3 wrapped components hold distinct identities from Todae primitives.
    expect(GiwaIndex.Text).not.toBe(Todae.Text);
    expect(GiwaIndex.EmptyState).not.toBe(Todae.EmptyState);
    expect(GiwaIndex.Button).not.toBe(Todae.Button);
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
    expect(GiwaIndex.Tabs).not.toBe(Todae.Tabs);
    expect(GiwaIndex.Breadcrumbs).not.toBe(Todae.Breadcrumbs);
    expect(GiwaIndex.Pagination).not.toBe(Todae.Pagination);
    expect(GiwaIndex.Nav).not.toBe(Todae.Nav);
    expect(GiwaIndex.Dialog).not.toBe(Todae.Dialog);
    expect(GiwaIndex.Popover).not.toBe(Todae.Popover);
    expect(GiwaIndex.Tooltip).not.toBe(Todae.Tooltip);
    expect(GiwaIndex.Coachmark).not.toBe(Todae.Coachmark);
    expect(GiwaIndex.Badge).not.toBe(Todae.Badge);
    expect(GiwaIndex.Avatar).not.toBe(Todae.Avatar);
    expect(GiwaIndex.Chip).not.toBe(Todae.Chip);
    expect(GiwaIndex.Progress).not.toBe(Todae.Progress);
    expect(GiwaIndex.Meter).not.toBe(Todae.Meter);
    expect(GiwaIndex.DataList).not.toBe(Todae.DataList);
    expect(GiwaIndex.Steps).not.toBe(Todae.Steps);
    expect(GiwaIndex.Code).not.toBe(Todae.Code);
    expect(GiwaIndex.Kbd).not.toBe(Todae.Kbd);
    expect(GiwaIndex.VisuallyHidden).not.toBe(Todae.VisuallyHidden);
  });

  it("renders Giwa components imported solely from @tounsoo/giwa", () => {
    render(
      <GiwaProvider locale="en">
        <Card>
          <Stack gap="normal">
            <Badge tone="info">Ready</Badge>
            <Button variant="primary">Save item</Button>
          </Stack>
        </Card>
      </GiwaProvider>,
    );
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save item" })).toBeInTheDocument();
  });

  it("enforces raw-primitive and single-primary-action lint rules alongside safe Giwa components", () => {
    const rawAlertDialog = lintText(
      `import { Dialog } from "@tounsoo/todae";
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

    const safeGiwa = lintText(
      `import { Button, Card, Dialog } from "@tounsoo/giwa";
export function Demo() {
  return (
    <Card>
      <Button variant="primary">Create</Button>
      <Dialog open={false} title="Settings">Modal content</Dialog>
    </Card>
  );
}
`,
      "src/Demo.tsx",
    );
    expect(safeGiwa).toEqual([]);
  });
});

# Accordion

Disclosure group composing Todae `Disclosure.Root` and `Disclosure.Summary` for single-item or multi-item expandable sections.

## Import

```tsx
import { Accordion } from "@tounsoo/giwa";
```

## Usage

```tsx
<Accordion
  type="single"
  defaultValue={["routing"]}
  items={[
    { id: "routing", title: "Routing rules", content: "Details about workspace routing." },
    { id: "webhooks", title: "Webhooks", content: "Configure outbound delivery hooks." },
  ]}
/>
```

## Rules & Accessibility

- Uses native `<details>` and `<summary>` for built-in browser disclosure semantics, keyboard navigation (`Enter`/`Space`), and find-in-page support.
- Supports both controlled (`value` + `onValueChange`) and uncontrolled (`defaultValue`) modes as well as non-collapsible single-item selection (`collapsible={false}`).

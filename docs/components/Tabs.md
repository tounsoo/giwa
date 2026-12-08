# Tabs

Keyboard-navigable tab list and panel switcher wrapping Todae `Tabs.Root`, `Tabs.List`, `Tabs.Tab`, and `Tabs.Panel` from a structured `items` array.

## Import

```tsx
import { Tabs } from "@tounsoo/giwa";
```

## Usage

```tsx
<Tabs
  listLabel="Workspace views"
  items={[
    { value: "overview", label: "Overview", content: <OverviewPane /> },
    { value: "logs", label: "Audit Logs", content: <LogsPane /> },
  ]}
/>
```

## Props & Rules

- `items: readonly TabItem[]` (required: `{ value, label, content, disabled?, keepMounted? }`; direct `children` disallowed)
- Controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue?` defaulting to first enabled item value)
- `orientation?: "horizontal" | "vertical"`, `activation?: "automatic" | "manual"`, `arrows?: boolean`, mutually exclusive `listLabel?: string` or `listLabelledBy?: string`, `listClassName?: string`, `panelClassName?: string`

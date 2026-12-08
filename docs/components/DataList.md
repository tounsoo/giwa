# DataList

Semantic `<dl>` key-value summary list wrapping Todae `DataList.Root`, `DataList.Item`, `DataList.Term`, and `DataList.Details` from structured `items`.

## Import

```tsx
import { DataList } from "@tounsoo/giwa";
```

## Usage

```tsx
<DataList
  items={[
    { id: "room", term: "Sanctuary", details: "Main Hall" },
    { id: "lang", term: "Target language", details: "Korean (한국어)" },
  ]}
/>
```

## Props & Rules

- `items: readonly DataListEntry[]` (required: `{ id?, term, details }`; direct `children` disallowed)
- `orientation?: "horizontal" | "vertical"` (default `"horizontal"`), `minItemSize?: string` (responsive multi-column layout)

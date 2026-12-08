# Stack

Flex stack container wrapping Todae `Stack.Root` with `direction="column"`, `gap="normal"` defaults, and Giwa semantic layout spacing roles.

## Import

```tsx
import { Button, Card, Stack } from "@tounsoo/giwa";
```

## Usage

```tsx
<Stack gap="section">
  <Card title="Profile">Details</Card>
  <Stack direction="row" gap="inline" align="center">
    <Button variant="secondary">Cancel</Button>
    <Button variant="primary">Save</Button>
  </Stack>
</Stack>
```

## Props & Rules

- `direction?: "row" | "column"` (default `"column"`)
- `gap?: StackGap` (default `"normal"`): accepts Todae density gaps plus Giwa semantic layout gaps (`"tight" | "inline" | "group" | "section" | "card" | "page"`, mapped via `--giwa-layout-*`)
- `as?: StackAs` (`"div" | "ul" | "ol" | "section" | "nav"`, etc.), `align`, `justify`, `wrap`, and `ref`

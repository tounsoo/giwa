# ScrollArea

Overflow scroll container wrapping Todae `ScrollArea.Root` with `axis="block"` default.

## Import

```tsx
import { ScrollArea, Stack } from "@tounsoo/giwa";
```

## Usage

```tsx
<ScrollArea focusable>
  <Stack gap="tight">{items}</Stack>
</ScrollArea>
```

## Props & Rules

- `axis?: "block" | "inline" | "both"` (default `"block"`)
- Supports Todae `ScrollArea.Root` props including `focusable`, `arrows`, `className`, and `ref` (use `focusable` or a focusable child when keyboard users need to scroll overflowing regions).

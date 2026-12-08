# Kbd

Keyboard keycap `<kbd>` element wrapping Todae `Kbd.Root` for inline key and shortcut notation.

## Import

```tsx
import { Kbd } from "@tounsoo/giwa";
```

## Usage

```tsx
<Kbd>
  <Kbd>Cmd</Kbd>+<Kbd>K</Kbd>
</Kbd>
```

## Props & Rules

- Forwards all native `<kbd>` props and refs onto Todae `Kbd.Root`.
- Nest individual key `<Kbd>` elements inside an outer `<Kbd>` when displaying multi-key shortcuts.

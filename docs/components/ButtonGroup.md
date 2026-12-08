# ButtonGroup

Related button group container wrapping Todae `Button.Group` with `.giwa-button-group` styling hooks.

## Import

```tsx
import { Button, ButtonGroup } from "@tounsoo/giwa";
```

## Usage

```tsx
<ButtonGroup>
  <Button variant="secondary">Day</Button>
  <Button variant="secondary">Week</Button>
  <Button variant="secondary">Month</Button>
</ButtonGroup>
```

## Props & Rules

- Forwards all Todae `Button.Group` props (`children`, `className`, `ref`, native group attributes).
- Use `IconButton` for icon-only controls inside a group.

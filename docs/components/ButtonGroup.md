# ButtonGroup

Related button group container wrapping Todae `Button.Group` with `.giwa-button-group` styling hooks.

## Import

```tsx
import { Button, ButtonGroup } from "@tounsoo/giwa";
```

## Usage

```tsx
<ButtonGroup aria-label="View interval">
  <Button variant="secondary">Day</Button>
  <Button variant="secondary">Week</Button>
  <Button variant="secondary">Month</Button>
</ButtonGroup>
```

## Props & Rules

- Forwards Todae `Button.Group` props (`children`, `aria-label`, `aria-labelledby`, `className`, `ref`, native `div` attributes except `role`, which Todae locks to `"group"`).
- Use `IconButton` for icon-only controls inside a group.

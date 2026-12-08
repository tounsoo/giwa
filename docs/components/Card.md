# Card

Structured surface container wrapping Todae `Card.Root`, `Card.Header`, `Card.Body`, and `Card.Footer` with opinionated header typography, falsy-safe slots, and flush body option.

## Import

```tsx
import { Button, Card, Text } from "@tounsoo/giwa";
```

## Usage

```tsx
<Card
  title="Translation Queue"
  description="Pending review items across languages"
  headerActions={<Button variant="secondary">Export</Button>}
  footer={<Text textRole="caption">Updated 2 minutes ago</Text>}
>
  <p>Queue contents</p>
</Card>
```

## Props & Rules

- `title?: ReactNode`, `titleAs?: "h2" | "h3" | "h4" | "p"` (default `"h2"`), `description?: ReactNode`, `headerActions?: ReactNode`
- `header?: ReactNode`: replaces default structured header inside `Card.Header`
- `footer?: ReactNode`: rendered in `Card.Footer` when truthy/non-empty (`0` renders, `false`/`null`/`undefined`/`""` omitted)
- `padding?: "default" | "none"` (default `"default"`; `"none"` uses `.giwa-card__body--flush` for edge-to-edge tables or media)

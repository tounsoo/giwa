# Grid

Responsive CSS Grid container wrapping Todae `Grid.Root` with Giwa semantic spacing roles.

## Import

```tsx
import { Card, Grid } from "@tounsoo/giwa";
```

## Usage

```tsx
<Grid minItemSize="16rem" gap="card">
  <Card title="Queue">12 active jobs</Card>
  <Card title="Glossary">480 verified terms</Card>
</Grid>
```

## Props & Rules

- Supports mutually exclusive `columns?: number` (fixed integer column count `>= 1`) or `minItemSize?: string` (responsive auto-fit track width) from Todae `Grid.Root`.
- `gap?: "none" | "tight" | "inline" | "group" | "section" | "card" | "page"` mapped via `data-giwa-gap` and `--giwa-layout-*`.
- Forwards `ref`, `className`, and layout container attributes.

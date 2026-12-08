# PageHeader

Consistent page/section header composing Todae `Breadcrumbs`, `kicker`, configurable `headingLevel`, muted description, and trailing action buttons.

## Import

```tsx
import { PageHeader } from "@tounsoo/giwa";
```

## Usage

```tsx
<PageHeader
  breadcrumbs={[{ label: "Workspace", href: "/" }, { label: "Glossary" }]}
  kicker="Dictionary"
  title="Korean Theological Terms"
  description="Standardized target translations across teams."
  actions={<Button.Root variant="primary">New entry</Button.Root>}
/>
```

## Props

- `title: ReactNode` (required)
- `headingLevel?: "h1" | "h2" | "h3"` (default `"h1"`)
- `kicker?: ReactNode`, `description?: ReactNode`, `breadcrumbs?: readonly PageHeaderBreadcrumb[]`, `actions?: ReactNode`

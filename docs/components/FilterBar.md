# FilterBar

Multi-facet filter bar composing Todae `Toolbar.Root`, `Menu.*` checkbox items, active count `Badge.Root` with `VisuallyHidden.Root`, removable `ChipList.Root`, `useFocusHandoff`, and `useAnnouncer`.

## Import

```tsx
import { FilterBar, type FilterFacet, type FilterValues } from "@tounsoo/giwa";
```

## Props

- `facets: readonly FilterFacet[]` (required): Facet groups with `key`, `label`, and `options`.
- `value: FilterValues` (required): Map of facet key to selected option values.
- `onValueChange: (next: FilterValues) => void` (required).
- `totalCount?: number` and `filteredCount?: number`: Optional result counter and live-region announcement.
- `toolbarLabel?: string`, `clearLabel?: string`, `onClearAll?: () => void`.

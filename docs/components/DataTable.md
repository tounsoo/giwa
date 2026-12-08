# DataTable

Generic data table composing Todae `ScrollArea.Root`, `Table.*`, `Table.SortButton`, `Checkbox.Root`, `useSelection`, `Toolbar.Root`, `Pagination.Root`, `Pagination.Item`, `Pagination.Ellipsis`, `paginationRange`, `useAnnouncer`, and Giwa `FormField` / `EmptyState`.

## Import

```tsx
import { DataTable, type DataTableColumn } from "@tounsoo/giwa";
```

## Props

- `caption: ReactNode` (required): Accessible `<caption />` naming the table (also labels the horizontal scroll region when `aria-label` is omitted).
- `rows: readonly T[]` (required) and `getRowKey: (row: T) => K` (required).
- `columns: readonly DataTableColumn<T>[]` (required): Defines `key`, `header`, `cell`, `isRowHeader`, `align`, and `sortable: true` paired with required `sortValue`.
- `searchable?: boolean`, `searchLabel?: string`, `matchesSearch?: (row: T, query: string) => boolean` (when `matchesSearch` is omitted, defaults to matching `getRowKey`, `getRowLabel`, and sortable columns' `sortValue`).
- `selectable?: boolean`, `selectedKeys?: readonly K[]`, `onSelectedKeysChange?: (keys: K[]) => void`, `getRowLabel?: (row: T) => string`.
- `bulkActions?: (selectedKeys: readonly K[], clear: () => void) => ReactNode` (omits the toolbar wrapper when rendering empty/null).
- `pageSize?: number`, `initialSort?: DataTableSort`.
- `emptyTitle?: ReactNode`, `emptyDescription?: ReactNode`, `emptyTitleAs?: EmptyStateTitleAs` (defaults to `"h2"` so it nests cleanly beneath `PageHeader`'s `<h1>`), `emptyState?: ReactNode`.
- `aria-label?: string` (overrides default `caption`-linked scroll region label) plus all native `Stack.Root` container props (`ref`, `id`, `data-*`).

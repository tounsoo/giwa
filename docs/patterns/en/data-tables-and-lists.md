# Data Tables & Lists

Collection browsing, multi-facet filtering, sorting, row selection with bulk actions, and client pagination.

## Anatomy

1. **Page header**: `<PageHeader>` with item count summary or top-level create action.
2. **Facet filters**: `<FilterBar>` with `<Toolbar.Root>` facet menus, removable `<ChipList.Root>` pills, and Clear all control.
3. **Collection table**: `<DataTable>` combining search field, selection toolbar (`bulkActions`), sortable columns, `<StatusBadge>` cells, `<Pagination.Root>`, and `<EmptyState>`.

## Components

- `DataTable` (`@tounsoo/giwa`) — sortable, searchable, selectable, paginated data table
- `FilterBar` (`@tounsoo/giwa`) — multi-facet dropdown menus, removable chips, and focus handoff
- `StatusBadge`, `PageHeader`, `EmptyState`, `GiwaProvider` (`@tounsoo/giwa`)
- `Button.Root`, `Stack.Root` (re-exported primitives from `@tounsoo/giwa`)

## Microcopy

- Always supply a concrete table `caption` ("Glossary entries", "Review queue").
- Result count strings ("4 of 12", "2 selected") and pagination controls localize automatically via `GiwaProvider`.
- Empty filter results explain why zero rows appear and include a one-click reset action.

## Accessibility

- Primary column sets `isRowHeader: true` (`<th scope="row">`); sortable column headers manage `aria-sort`.
- Per-row and select-all checkboxes carry localized screen-reader labels via `getRowLabel` and `VisuallyHidden.Root`.
- Clearing or removing the final active filter chip hands focus cleanly back to the first facet trigger via `useFocusHandoff`.
- Filter counts and page changes announce politely via `useAnnouncer`.

## Responsive behavior

- `<DataTable>` wraps its table inside horizontal `<ScrollArea.Root axis="inline" focusable>` so dense tables scroll safely on narrow viewports without breaking page width.
- Filter bar chips and table toolbars wrap across lines gracefully using flex wrap and `--giwa-layout-inline`.

## Do / Don't

- **Do**: Mark the primary identifying column `isRowHeader: true` and provide `getRowLabel` whenever `selectable` is true.
- **Do**: Pair `filteredCount` and `totalCount` on `<FilterBar>`.
- **Don't**: Omit `sortValue` on a column marked `sortable: true`.
- **Don't**: Hand-build separate chip lists outside `<FilterBar>`.

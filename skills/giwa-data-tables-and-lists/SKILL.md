---
name: giwa-data-tables-and-lists
description: Compose filterable, sortable, selectable, paginated data views using Giwa FilterBar, DataTable, StatusBadge, PageHeader, and EmptyState.
---

# Data Tables & Lists Skill

Use this pattern for structured tables, queues, glossaries, and bulk-action dashboards.

## Steps

1. Pair `<PageHeader>` above `<FilterBar facets={...} value={filters} onValueChange={setFilters} filteredCount={...} totalCount={...} />`.
2. Render `<DataTable caption="..." rows={filteredRows} getRowKey={...} getRowLabel={...} columns={...} searchable selectable bulkActions={...} pageSize={...} />`.
3. Mark the primary identifying column `isRowHeader: true` for `<th scope="row">`, provide `sortValue` on every `sortable: true` column, and use `<StatusBadge status={...} />` in status cells.
4. Provide `emptyTitle` / `emptyDescription` or a custom `<EmptyState>` with a filter-reset action when `filteredRows` is empty.
5. Verify sorting, search, chip removal focus handoff, selection, pagination, and `axe-core` checks.

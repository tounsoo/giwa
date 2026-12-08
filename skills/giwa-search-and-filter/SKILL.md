---
name: giwa-search-and-filter
description: Compose live keyword search, OptionList scope selection, multi-facet FilterBar controls, and EmptyState recovery using Giwa.
---

# Search & Filter Skill

Use this pattern for search-first dashboards, catalogs, and multi-facet discovery screens.

## Steps

1. Pair `<PageHeader>` above a `<FormField label={...}>` wrapping a controlled `<Field.TextInput type="search" value={query} onValueChange={setQuery} />`.
2. Render `<OptionList.Root aria-label={...} selectionMode="single" value={scope} onValueChange={setScope}>` from `@tounsoo/giwa` for inline collection scoping (use `<Combobox>` from `@tounsoo/giwa` when a searchable dropdown picker is needed).
3. Render `<FilterBar facets={...} value={filters} onValueChange={setFilters} filteredCount={filtered.length} totalCount={items.length} />`.
4. Render matching `<Card.Root>` items with `<StatusBadge status={...} />`, or `<EmptyState action={<Button.Root onClick={resetAll}>...</Button.Root>} />` when zero items match.
5. Verify keyboard navigation, search-to-empty recovery, bilingual rendering, and zero `axe-core` violations.

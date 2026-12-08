# Search & Filter

Interactive collection discovery combining live keyword search, a collection scope selector, and multi-facet filtering with accessible empty recovery.

## Anatomy

1. **Header**: `<PageHeader>` framing the collection and displaying a live result summary.
2. **Search input & scope**: `<FormField>` with controlled `<Field.TextInput type="search">` alongside `<OptionList.Root>` scope choices (`@tounsoo/todae@0.13.0` provides `OptionList` as the Foundation listbox primitive where Combobox remains a recipe).
3. **Facet bar**: `<FilterBar>` managing dropdown facet menus, removable `<ChipList.Root>` pills, Clear all, and polite result count announcements.
4. **Results & recovery**: `<Card.Root>` result items paired with `<StatusBadge>`, or an `<EmptyState>` with a single reset action when zero items match.

## Components

- `FormField` (`@tounsoo/giwa`) — labeled search input (`Field.TextInput`)
- `FilterBar` (`@tounsoo/giwa`) — multi-facet dropdowns, removable chips, focus handoff
- `PageHeader`, `StatusBadge`, `EmptyState`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Field.TextInput`, `OptionList`, `Card`, `Button.Root`, `Stack.Root` (`@tounsoo/todae`)

## Microcopy

- Label the search field clearly ("Search sermons and terms") with an empty-friendly placeholder.
- Show exact counts ("3 of 6") via `<FilterBar filteredCount={...} totalCount={...} />`.
- When both query and facets yield zero matches, explain why in `<EmptyState>` and provide a single "Reset search and filters" button.

## Accessibility

- Give `<OptionList.Root>` an explicit accessible name (`aria-label`) so keyboard users navigate scopes with Arrow keys and Enter/Space.
- `<FilterBar>` announces result updates politely via `useAnnouncer` and restores focus cleanly to the first facet button when all active filter chips are removed.
- Wrap search controls and results inside semantic landmarks (`<section aria-label="...">` / `<main>`).

## Responsive behavior

- Arrange the search input and facet bar in a vertical `<Stack.Root gap="normal">` so controls stack without crowding on narrow screens.
- Active filter chips inside `<FilterBar>` wrap cleanly across lines with `--todae-giwa-layout-tight`.

## Do / Don't

- **Do**: Combine `OptionList` + `FormField` + `FilterBar` against a single derived filtered array so counts never drift.
- **Do**: Reset both the search query and facet map from `<EmptyState>`.
- **Don't**: Render unlabelled search inputs or duplicate filter chip strips outside `<FilterBar>`.
- **Don't**: Reach for non-existent Foundation `Combobox` exports when `OptionList` + `FilterBar` covers selection and filtering cleanly.

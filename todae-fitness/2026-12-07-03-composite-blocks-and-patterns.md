# Todae-Fitness Log: P2 Composite Blocks & 6 v0 Patterns

```yaml
task: P2 AppShell, DataTable, FilterBar & 6 v0 bilingual patterns (forms-and-validation, empty-loading-error, navigation-and-app-shell, data-tables-and-lists, dialogs-and-confirmation, notifications-and-toasts)
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types | dist JS
    todae_ref: node_modules/@tounsoo/todae/dist/components/Splitter.d.ts
    what: Splitter.Root, ScrollArea.Root, and ChipList.Root guard ResizeObserver in jsdom; adding ResizeObserver and Element.scrollIntoView polyfills in tests/setup.ts enables full layout measurement in jsdom unit tests
    minutes_lost: 8
    proposed_todae_change: "Provide or document jsdom test polyfills (ResizeObserver, scrollIntoView, checkVisibility) in an official testing guide"
  - kind: misread-docs
    looked_in: dist types | docs MCP
    todae_ref: node_modules/@tounsoo/todae/dist/components/Nav.d.ts
    what: Todae Nav exports Nav.Group, Nav.Item, Nav.Link, and Nav.Branch (not Nav.List), discovered when checking Navigation & App Shell pattern composition
    minutes_lost: 3
    proposed_todae_change: "Show the Nav.Root -> Nav.Group -> Nav.Item hierarchy prominently in AppShell recipe docs"
  - kind: misread-types
    looked_in: dist types | docs MCP
    todae_ref: node_modules/@tounsoo/todae/dist/components/Pagination.d.ts
    what: Pagination exposes only Pagination.Root, Pagination.Item, and Pagination.Ellipsis alongside paginationRange(), expecting consumers to provide inner <button> elements with aria-current="page"
    minutes_lost: 4
    proposed_todae_change: "Keep Pagination recipe cross-referenced cleanly from DataTable recipe metadata"
  - kind: workaround
    looked_in: docs MCP
    todae_ref: https://todae.omsoo.design/api/mcp (get_recipe / get_example)
    what: MCP recipe lookups still return http://localhost:3000/... docsUrl links and example slugs require exact matching against recipes/*
    minutes_lost: 2
    proposed_todae_change: "Normalize Todae MCP docsUrl host to https://todae.omsoo.design in production"
metrics:
  turns: 4
  lint_or_type_errors_from_todae: 1
  lines_in_giwa_wrapper: 730
```

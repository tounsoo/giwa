# Pagination

Numbered page navigation landmark wrapping Todae `Pagination.Root`, `Pagination.Item`, `Pagination.Ellipsis`, and `paginationRange` with bilingual previous/next controls.

## Import

```tsx
import { Pagination } from "@tounsoo/giwa";
```

## Usage

```tsx
<Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
```

## Props & Rules

- `page: number`, `totalPages: number`, `onPageChange: (page: number) => void` (required; direct `children` disallowed)
- `siblings?: number`, `boundaries?: number`, `previousLabel?: string`, `nextLabel?: string`
- Returns `null` when `totalPages < 1`; marks disabled bounds with `aria-disabled="true"` and active page with `aria-current="page"`.

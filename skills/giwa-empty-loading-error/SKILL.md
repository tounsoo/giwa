---
name: giwa-empty-loading-error
description: Implement consistent loading, inline error recovery, and actionable empty states using Giwa LoadingState, ErrorState, and EmptyState in English and Korean.
---

# Empty, Loading & Error States Skill

Use this pattern whenever a view renders async data or filtered collections.

## Steps

1. Preserve page identity with `<PageHeader title="..." actions={<StatusBadge status={...} />} />` across all three states.
2. **Loading**: Render `<LoadingState variant="skeleton" lines={3} aria-label={...} />` matching the approximate layout height/structure rather than blocking the entire viewport with a centered spinner.
3. **Error**: Render `<ErrorState title="..." description="..." retryLabel={useGiwa().strings.retry} onRetry={...} />` for recoverable failures.
4. **Empty**: Render `<EmptyState title="..." description="..." action={<Button.Root variant="primary">...</Button.Root>} />`. Never render raw `<EmptyState.Root>` (`giwa/no-raw-todae-primitive`) or pass deprecated `actions` (`giwa/no-deprecated-api`).
5. Verify both `"en"` and `"ko"` locales via `vp test` + `axe-core`.

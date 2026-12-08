---
name: giwa-empty-loading-error
description: Implement consistent loading, inline error recovery, and actionable empty states using Skeleton.Root, Alert.Root, and Giwa EmptyState in English and Korean.
---

# Empty, Loading & Error States Skill

Use this pattern whenever a view renders async data or filtered collections.

## Steps

1. Preserve page identity with `<PageHeader title="..." actions={<StatusBadge status={...} />} />` across all three states.
2. **Loading**: Render `<Skeleton.Root>` blocks matching the approximate layout height/structure rather than blocking the entire viewport with a centered spinner; expose an accessible live status region.
3. **Error**: Render `<Alert.Root tone="critical">` with `<Alert.Title>`, `<Alert.Description>`, and `<Alert.Actions>` containing a localized retry button (`useGiwa().strings.retry`).
4. **Empty**: Render `<EmptyState title="..." description="..." action={<Button.Root variant="primary">...</Button.Root>} />`. Never render raw `<EmptyState.Root>` (`giwa/no-raw-todae-primitive`) or pass deprecated `actions` (`giwa/no-deprecated-api`).
5. Verify both `"en"` and `"ko"` locales via `vp test` + `axe-core`.

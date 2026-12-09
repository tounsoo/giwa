# 기와 Giwa (`@tounsoo/giwa`)

An opinionated, agent-ready product design system layered on `@tounsoo/todae` (**Foundation**).

- **Docs & Theme Playground**: [giwa.omsoo.design](https://giwa.omsoo.design)
- **Versioning**: `0.x` semver managed by Changesets and automated GitHub Actions npm OIDC publishing; deprecation shims (`warnDeprecatedOnce`) and `@tounsoo/giwa/codemod` transforms remain supported for one minor release before removal. See [RELEASING.md](./RELEASING.md) for one-time npm bootstrap and automated release steps.
- **Workflow Skills**: Uses upstream `mattpocock/skills` and `emilkowalski/skills` (intentionally does not use `tounsoo/home`).

## Status

Complete 61-component opinionated design system built on `@tounsoo/todae@0.13.0` (verified in outside consumer `tounsoo/giwa-test-app`) with self-contained `@tounsoo/giwa/styles.css` and zero pass-through re-exports ([ADR-0007](./docs/adr/0007-self-contained-styles-and-standalone-consumption.md), [ADR-0008](./docs/adr/0008-opinionated-component-surface.md)). See [docs/plan.md](./docs/plan.md), [docs/spec.md](./docs/spec.md), [docs/migration/from-todae.md](./docs/migration/from-todae.md), and [AGENTS.md](./AGENTS.md).

## Toolchain

```sh
pnpm install
pnpm exec vp check --deny-warnings
pnpm exec vp test
pnpm exec vp pack
```

# 기와 Giwa (`@tounsoo/giwa`)

An opinionated, agent-ready product design system layered on `@tounsoo/todae` (**Foundation**).

- **Docs & Theme Playground**: [giwa.omsoo.design](https://giwa.omsoo.design)
- **Versioning**: `0.x` semver managed by Changesets and automated GitHub Actions npm OIDC publishing; deprecation shims (`warnDeprecatedOnce`) and `@tounsoo/giwa/codemod` transforms remain supported for one minor release before removal.
- **Workflow Skills**: Uses upstream `mattpocock/skills` and `emilkowalski/skills` (intentionally does not use `tounsoo/home`).

## Status

P0–P3 core build complete on `@tounsoo/todae@0.13.0` (outside-consumer verification in `tounsoo/giwa-test-app`). See [docs/plan.md](./docs/plan.md), [docs/spec.md](./docs/spec.md), [docs/migration/from-todae.md](./docs/migration/from-todae.md), and [AGENTS.md](./AGENTS.md).

## Toolchain

```sh
pnpm install
pnpm exec vp check --deny-warnings
pnpm exec vp test
pnpm exec vp pack
```

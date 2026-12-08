# Vite+ (`vp`) as the Unified Toolchain

Both `tounsoo/giwa` and `tounsoo/giwa-test-app` standardize on Vite+ (`vite-plus@1.9.0`) configured in `vite.config.ts` for formatting, linting, typechecking (`vp check --deny-warnings`), unit/DOM testing (`vp test`), library bundling and declarations (`vp pack`), and cached CI task orchestration (`vp run --cache`).

## Considered Options

- **Separate Prettier + ESLint + tsc + Vitest + tsup configs**: Familiar individual tools, but fragments configuration across half a dozen dotfiles, lacks native Oxlint JS plugin dogfooding, and duplicates CI caching logic.

## Consequences

- Oxlint JS plugin authoring imports from `vite-plus/lint/plugins` and tests import from `vite-plus/test` rather than standalone `vitest` or `@oxlint/plugins` packages, eliminating version drift with the bundled runner.
- Consumers using Vite+ adopt Giwa lint rules with one spread (`lint: { ...giwaLint }`) in `vite.config.ts`.

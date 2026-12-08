# Coding Standards

All code in `tounsoo/giwa` follows these standards in addition to the automated checks in [AGENTS.md](./AGENTS.md).

## TypeScript & Module Boundaries

- **Strict types, closed unions**: Never expose open `string` escapes where a closed union applies (e.g., `StatusBadgeStatus`, `ConfirmTone`, `TextRole`, `GiwaLocale`). Use `never` properties to ban mutually exclusive props at compile time.
- **No `any` or unsafe assertions**: Prefer type narrowing and explicit public `@tounsoo/todae` types.
- **Named exports only**: Export **Components**, hooks, types, and utilities by name from `src/index.ts` and dedicated subpath entrypoints. Avoid default exports outside config files (`vite.config.ts`) and **Linter Adapter** formats that require them.
- **Native prop naming**: Never shadow native HTML or ARIA attributes (such as `role`) with **Giwa**-specific props; use explicit names like `textRole` on `Text`.
- **Vite+ import hygiene**: Test files must import from `'vite-plus/test'`. Oxlint JS plugins must import from `'vite-plus/lint/plugins'` and `'vite-plus/lint/plugins-dev'`.

## React & Foundation Composition

- **Compose, never re-implement**: Render public `@tounsoo/todae` exports (`Button.Root`, `Dialog.Root`, `Field.Root`, `Table.Root`, `Toast.Region`, etc.). Never duplicate **Foundation** portal, focus, or keyboard state machines.
- **Forward refs & native attributes**: **Components** wrapping DOM-producing **Foundation** roots must pass `ref`, `className`, and native HTML attributes through safely using `composeRefs` when merging refs.
- **Bilingual defaults (`en` / `ko`)**: User-facing default chrome labels (`Cancel`, `Confirm`, `Close`, status labels, skip link, empty/loading states) read from `useGiwa().strings` so switching `GiwaProvider locale="ko"` localizes the tree automatically.
- **Deprecations**: Mark deprecated APIs with `@deprecated` JSDoc, route through `warnDeprecatedOnce`, and document replacement codemods.

## CSS, Tokens & Interaction Craft (Emil Kowalski Standards)

- **Cascade layer discipline**: Place all **Giwa** styles inside `@layer giwa` after `@layer reset, todae, giwa, app;`. Never rely on `!important`.
- **Tokens only**: Consume `var(--todae-*)` and `var(--todae-giwa-*)` custom properties exclusively. Raw color literals (`#...`, `rgb(...)`, `hsl(...)`, `oklch(...)` outside DTCG JSON) and raw spacing (`px`/`rem` outside zero, hairline `1px` borders, or breakpoint media queries) are forbidden.
- **Motion craft**:
  - Never write `transition: all` — list animated properties explicitly (`opacity`, `transform`, `background-color`, `border-color`).
  - Micro-interactions must stay ≤ 300ms with exit faster than enter and `ease-out` / **Foundation** motion tokens (never `ease-in` on UI transitions).
  - Gate pointer hover transitions with `@media (hover: hover) and (pointer: fine)`.
  - Under `@media (prefers-reduced-motion: reduce)`, preserve subtle opacity/color transitions while removing transform-based movement.

## Testing & Verification

- **TDD at public seams**: Write failing behavior, type, and lint tests against public interfaces before implementing. Avoid tautological tests or mocking internal helpers.
- **Accessibility bar**: Every **Component** and canonical **Pattern** example must pass `axe-core` with 0 violations and exercise real keyboard interactions (Enter, Escape, Tab focus placement/restoration) in tests.
- **Determinism**: CLI, codemod, and **Fixture Suite** tests must assert exact deterministic outputs and idempotency.

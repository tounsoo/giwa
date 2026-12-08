---
"@tounsoo/giwa": minor
---

Re-export approved Foundation UI primitives, hooks, formatters, theme utilities, and TypeScript types directly from `@tounsoo/giwa` and `@tounsoo/giwa/primitives` (excluding superseded `Text`, `EmptyState`, `Label`, and root provider primitives, and aliasing Foundation's `type Toaster` as `TodaeToaster`), extend lint rules (`giwa/no-raw-todae-primitive`, `giwa/single-primary-action`) to guard `@tounsoo/giwa` re-exports equivalently, index `reexportedPrimitives` in `manifest.json`, and support `giwa info <Primitive>`.

# Single `@tounsoo/giwa` Package with Subpath Exports

Giwa ships as a single npm package, `@tounsoo/giwa`, exposing stylesheets, tokens, manifest metadata, linter adapters, codemods, patterns, skills, and CLI binary through `package.json` subpath exports (`./tokens.css`, `./styles.css`, `./manifest.json`, `./lint/*`, `./codemod`).

## Considered Options

- **Split `@tounsoo/giwa-tokens` + `@tounsoo/giwa-react` + per-linter npm packages**: Avoids React as a peer dependency for pure-CSS consumers, but splits releases, versions, and changelogs across multiple packages before any non-React consumer exists.

## Consequences

- Consumers install one dependency and keep runtime components, tokens, manifest, and lint rules locked to one version, matching `@tounsoo/todae`.
- Splitting `@tounsoo/giwa-tokens` later remains a clean additive extraction if a non-React consumer requires it.

# Linter-Agnostic Rule Core with Thin Linter Adapters

All Giwa lint rule logic, AST/CSS checks, autofix edits, and fix-naming diagnostic messages live in a single Rule Core (`oxc-parser` for TS/TSX, `postcss` for CSS), which feeds the standalone `giwa lint` CLI and thin adapters for Oxlint/Vite+, ESLint, and Biome verified against a shared fixture parity suite.

## Considered Options

- **ESLint-first rules with compatibility wrappers**: Mature plugin API, but leaves Oxlint CSS coverage gaps and ties rule maintenance to ESLint AST assumptions as Oxlint and Biome adoption grows.
- **Per-linter rule re-implementations**: Uses each linter's native visitor idioms, but guarantees diagnostic message drift and duplicated rule logic across Oxlint, ESLint, Biome, and CSS.

## Consequences

- Diagnostic messages, rule IDs, and edits stay identical across `giwa lint`, Oxlint, and ESLint; adapters that cannot express specific rules (such as CSS rules in Oxlint) declare them explicitly so `giwa doctor` flags the gap.
- CSS linting remains reliably enforceable in CI via `giwa lint` even when a consumer's JS linter cannot lint stylesheets.

# Separate Repository and Published-Only Rule for Giwa

Giwa lives in its own repository (`tounsoo/giwa`) and installs `@tounsoo/todae` as an exact-pinned npm dependency rather than living inside Todae's monorepo. Under the Published-Only Rule decided by Ben, agents working in `tounsoo/giwa` use only the installed `@tounsoo/todae` package, its public docs site, and its MCP server—never `tounsoo/todae` source on GitHub—and log a `needed-source` event in `todae-fitness/` whenever published surfaces are insufficient.

## Considered Options

- **Monorepo workspace package (`workspace:*` inside `tounsoo/todae`)**: Faster atomic cross-layer changes, but lets Giwa import Todae internals and hides missing docs, types, and metadata that outside consumers actually face.
- **Separate repository with source lookup**: Isolates package boundaries at runtime, but still lets agents work around documentation or `.d.ts` gaps by reading Todae's source repo.

## Consequences

- Every dependency from Giwa onto Todae passes strictly through Todae's public npm exports and types.
- Missing Todae capabilities require a `todae-fitness/` log entry and an upstream Todae release rather than an internal patch, making published-surface fitness measurable over time.

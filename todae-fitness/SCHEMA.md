# Todae-Fitness Log Schema

Every unit of work in `tounsoo/giwa` that builds on or evaluates `@tounsoo/todae` writes one markdown file in `todae-fitness/<YYYY-MM-DD>-<task-slug>.md` with a YAML frontmatter/code block matching the concept Page schema:

```yaml
# todae-fitness/<date>-<task>.md
task: Giwa ConfirmDialog on Dialog.Root
todae_version: 0.13.0        # the published version installed from npm
todae_access: published-only | local-link   # local-link = a locally built Todae was linked
outcome: done | done-with-workaround | blocked
events:
  - kind: stuck | workaround | reimplemented | misread-docs | misread-types | escape-hatch | needed-source
    looked_in: dist types | README | schema | docs site | docs MCP   # published surfaces checked first
    todae_ref: node_modules/@tounsoo/todae/dist/components/Dialog.d.ts
    what: one line
    minutes_lost: 20
    proposed_todae_change: issue or PR title
metrics:
  turns: 0
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 0
```

## Event Kinds

- `needed-source`: Published surfaces (`dist` types, `README`, `schema/components.json`, `https://todae.omsoo.design`, and Todae MCP) did not answer a necessary question; reading `tounsoo/todae` source remained blocked by the Published-Only Rule.
- `workaround`: Required wrapping, copying, or adapting around an intentional omission or bug in the published Todae surface.
- `stuck`: Progress stalled while locating or debugging a Todae behavior through published surfaces.
- `misread-docs` / `misread-types`: Docs or `.d.ts` wording led to an incorrect first assumption.
- `escape-hatch`: Forced to drop down to custom CSS, DOM queries, or non-standard overrides.
- `reimplemented`: Built logic locally because Todae's export was private or uncomposable.

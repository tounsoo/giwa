# Todae-Fitness Log — Brand Tokens, `--giwa-*` Prefix & Eval Gaps (2026-12-07)

Session auditing published `@tounsoo/todae@0.13.0` (`node_modules/@tounsoo/todae` + `https://todae.omsoo.design`) while emitting `--giwa-*` tokens, configuring Ceramic Indigo / IBM Plex brand tokens, and investigating outside-consumer eval findings (`tounsoo/giwa-test-app`).

---

## Event 1: `todae-tokens` hardcodes `--todae-` prefix on company tokens (`workaround`)

- **when**: 2026-12-07T19:58:00-08:00
- **task**: Emit `--giwa-*` custom properties for `@tounsoo/giwa` company tokens while retaining `ThemeProvider` / APCA contrast validation
- **kind**: `workaround`
- **blocking**: no
- **time_lost**: 15
- **todae_version**: `0.13.0`
- **published_surface**:
  - `node_modules/@tounsoo/todae/dist/scripts/tokens/build.js` (`buildCompanyTokens`)
  - `node_modules/@tounsoo/todae/dist/scripts/tokens/serialize.js` (`cssVarName(path) => --todae-${path.replaceAll('.', '-')}`)
- **symptom**: All company resolver tokens (`giwa.layout.*`, `giwa.type.*`, `giwa.brand.*`) receive hardcoded `--todae-giwa-*` variable names and `--_todae-giwa-*` override inputs with no configurable prefix parameter in `buildCompanyTokens` or `todae-tokens build`.
- **workaround**: Wrapped `buildCompanyTokens` in `scripts/build-tokens.ts` to rewrite company `--todae-giwa-*` declarations/catalog entries to `--giwa-*` while keeping `--_todae-giwa-*` inside each `var(--_giwa-*, var(--_todae-giwa-*, ...))` fallback chain so `<GiwaProvider overrides={...}>` still works via `ThemeProvider`.
- **what_todae_should_add**: Add an optional `--prefix` / `companyPrefix` option on `buildCompanyTokens` (default `"--todae-"`) so design systems can emit `--giwa-*` (and `--_giwa-*`) natively.

---

## Event 2: `Form.Root` keeps internal `aria-invalid` across React state resets unless a native `reset` event fires (`misread-docs`)

- **when**: 2026-12-07T19:20:00-08:00
- **task**: Blinded Agent-Readiness Eval `cond-c/task-1` (profile form validation & Reset action in `tounsoo/giwa-test-app`)
- **kind**: `misread-docs`
- **blocking**: no
- **time_lost**: 10
- **todae_version**: `0.13.0`
- **published_surface**:
  - `node_modules/@tounsoo/todae/dist/components/Form.d.ts` (`Form.Root`)
  - `skills/giwa-forms-and-validation/SKILL.md`
- **symptom**: Clearing controlled React values and error props from a `<Button.Root type="button">` handler leaves internal invalid state (`aria-invalid="true"`) on `<Form.Root>` fields until a native `<form>` `reset` event (`<Button.Root type="reset">` or `form.reset()`) triggers `Form.Root`'s reset listener.
- **workaround**: Updated Giwa docs and `skills/giwa-forms-and-validation/SKILL.md` to specify `<Button.Root type="reset" variant="secondary">` (or `formRef.current?.reset()`) for Reset actions, keeping `type="button"` for Cancel navigation.
- **what_todae_should_add**: Document `Form.Root`'s native `onReset` requirement prominently in `Form` component JSDoc / `components.json` / docs.

---

## Event 3: `Splitter.Root` places focusable `Splitter.Handle` outside `<nav>`/`<main>` landmarks (`workaround`)

- **when**: 2026-12-07T19:25:00-08:00
- **task**: Blinded Agent-Readiness Eval `cond-b/task-5` and `cond-c/task-5` (`AppShell` `axe-core` region audit in `tounsoo/giwa-test-app`)
- **kind**: `workaround`
- **blocking**: no
- **time_lost**: 12
- **todae_version**: `0.13.0`
- **published_surface**:
  - `node_modules/@tounsoo/todae/dist/components/Splitter.d.ts` (`Splitter.Root`, `Splitter.Handle`, `Splitter.Panel`)
- **symptom**: `Splitter.Root` requires direct `[Splitter.Panel, Splitter.Handle, Splitter.Panel]` children and does not accept an outer landmark wrapper around `Handle` alone, placing focusable `Splitter.Handle` (`role="separator"`, `tabIndex={0}`) outside `<nav>` and `<main>` landmarks and triggering `axe-core`'s `region` rule (`All page content should be contained by landmarks`) in standalone component/page tests. Wrapping `Splitter.Root` in `role="region"` would nest `<main>` inside a non-document landmark (`landmark-main-is-top-level`).
- **workaround**: Documented in `giwa-fitness/2026-12-07-agent-readiness-eval.md`; left the core hierarchy untouched rather than violating `landmark-main-is-top-level`.
- **what_todae_should_add**: Allow `Splitter.Handle` to attach to the panel landmark semantics or support an optional `aria-hidden` / landmark-friendly divider option in `Splitter`.

# Sermon-Translator Migration Guide (`@tounsoo/giwa`)

Incremental guide for migrating an existing `@tounsoo/todae` application (specifically `tounsoo/sermon-translator`) onto `@tounsoo/giwa`.

## Prerequisites

1. Pin `@tounsoo/todae` to the exact version required by `@tounsoo/giwa` (`0.13.0`):
   ```bash
   pnpm add -E @tounsoo/todae@0.13.0 @tounsoo/giwa
   ```
2. Verify installation and stylesheet order with:
   ```bash
   pnpm exec giwa doctor
   ```

## Step 1: Cascade Layers, Providers & Token Migration

Import styles in layer order at the app entrypoint before any product CSS (`@layer app`):

```tsx
import "@tounsoo/todae/todae.css";
import "@tounsoo/giwa/tokens.css";
import "@tounsoo/giwa/styles.css";
import "./globals.css";
```

Wrap custom styles in `globals.css` inside `@layer app { ... }`, replace nested `ThemeProvider` / `StringsProvider` / local `todae-strings-en.ts` setup with a single `<GiwaProvider locale={locale}>`, and migrate custom layout spacing aliases (`--layout-*`, `--space-layout-*`) to `@tounsoo/giwa` layout roles (`--todae-giwa-layout-tight`, `inline`, `group`, `kicker`, `card`, `section`, `page`):

```bash
pnpm exec giwa codemod layout-aliases-to-giwa-tokens src --write
```

Run `pnpm exec giwa lint src` to surface remaining raw `px`/`rem`, raw hex/`rgb()` colors, and `!important` overrides.

## Step 2: Automated JSX Component Codemods

Preview diffs without writing (`--json`) before applying safe AST-based idempotent transforms:

```bash
pnpm exec giwa codemod all src --json
pnpm exec giwa codemod all src --write
```

Targeted transforms included:

1. `field-label-to-form-field`: rewrites `<Field.Group>` + `<Label.Root>` + `<Field.Root>` and legacy `<FieldLabel>` wrappers to `<FormField>`.
2. `alert-dialog-to-confirm-dialog`: rewrites raw `<Dialog.Root role="alertdialog">` blocks to `@tounsoo/giwa`'s `<ConfirmDialog>` (inferring `confirmTone="critical"` on destructive titles/confirm labels).
3. `icon-button-to-giwa`: rewrites icon-only `<Button.Root><Button.Icon>...</Button.Icon></Button.Root>` to `<IconButton icon={...} />` (`giwa lint` then flags any missing `aria-label`).
4. `layout-aliases-to-giwa-tokens`: migrates `--layout-*` aliases to `--todae-giwa-layout-*`.

Also update direct `<Text.Root>` or raw `<Text variant="...">` typography wrappers to `<Text textRole="display" | "headline" | "title" | "body" | "label" | "caption">` from `@tounsoo/giwa` (`pnpm exec giwa lint --fix` autofixes deprecated `<Text variant>` props).

## Step 3: Replace Local Wrappers, Shell, Table & Filter Chrome

- Swap imports of local `<ConfirmDialog>` (and deprecated `tone=` via `giwa lint --fix`) and local `ActionIcon` buttons (`<IconButton aria-label="..." icon={...} />`) to `@tounsoo/giwa`.
- Replace local `StaffShell`, custom table toolbars, and filter chip bars with Giwa's composite blocks:

```tsx
<AppShell brand="Sermon Console" sidebar={<Nav.Root aria-label="Primary">...</Nav.Root>}>
  <PageHeader title="Sermon Queue" />
  <FilterBar
    facets={facets}
    value={filters}
    onValueChange={setFilters}
    filteredCount={filtered.length}
    totalCount={rows.length}
  />
  <DataTable
    caption="Sermons"
    rows={filtered}
    getRowKey={(r) => r.id}
    getRowLabel={(r) => r.title}
    columns={columns}
    searchable
    selectable
  />
</AppShell>
```

## Step 4: Enable Linting (Vite+, ESLint, or Biome)

For existing apps like `sermon-translator`, adopt rules incrementally by starting with `"warn"` overrides per file/rule and promoting to `"error"` once cleanup completes:

- **Vite+**: spread `giwaLint` from `@tounsoo/giwa/lint/vite-plus` into `vite.config.ts`.
- **ESLint 10 (flat config)**: append `giwaEslintRecommended` directly as an array element (do **not** object-spread `giwaEslintRecommended` itself) alongside a TS parser if using `@typescript-eslint/parser`, plus `giwa lint` in CI for CSS rules:
  ```js
  import { giwaEslintRecommended } from "@tounsoo/giwa/lint/eslint";
  export default [giwaEslintRecommended];
  ```
- **Biome 2.6**: load `createBiomeConfig()` / `getBiomePluginPaths()` from `@tounsoo/giwa/lint/biome`, plus `giwa lint` in CI for full CSS & multi-action form checks (`giwa doctor` lists exact unsupported rules per adapter).

## Step 5: Track Progress & Reuse CI Workflow

Track migration metrics across PRs (`json`, `md`, or `html`) and reuse `.github/workflows/giwa-consumer-ci.yml` directly in consumer CI:

```yaml
jobs:
  giwa:
    uses: tounsoo/giwa/.github/workflows/giwa-consumer-ci.yml@main
    with:
      lint-path: src
      run-adopt: true
```

```bash
pnpm exec giwa adopt src --format md
pnpm exec giwa adopt src --format html --out reports/giwa-adoption.html
```

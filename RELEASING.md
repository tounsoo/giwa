# Releasing `@tounsoo/giwa`

`@tounsoo/giwa` follows `0.x` semver managed by Changesets and publishes via [`.github/workflows/release.yml`](./.github/workflows/release.yml) using GitHub Actions **npm OIDC Trusted Publishing** (zero long-lived npm tokens).

## One-Time npm Bootstrap (First Publish of `@tounsoo/giwa`)

Because `@tounsoo/giwa` does not exist on npm yet (`404`), npm has no package settings page where a Trusted Publisher can be registered. Run this one-time bootstrap locally after this release-fix setup is on `main`:

> **Note on merge ordering:** Pushing/merging to `main` triggers `.github/workflows/release.yml` (`Version Packages`) immediately. Enable **"Allow GitHub Actions to create and approve pull requests"** (Step 4) **before** merging to avoid an immediate `403` when creating the `"chore: version packages"` PR (or re-run the `Release` workflow after enabling it).

### 1. Clone merged `main`, install dependencies, verify, and build `dist/`

Run from a clean clone on `main` (at the repository root `giwa/`, where `package.json` lives). Because `package.json` has no `prepublishOnly` script, running `pnpm exec vp pack` before publishing is required so `dist/` is freshly compiled:

```sh
git clone https://github.com/tounsoo/giwa.git
cd giwa
git checkout main && git pull --ff-only
pnpm install --frozen-lockfile
pnpm exec vp run tokens:check
pnpm exec vp run manifest:check
pnpm exec vp check --deny-warnings
pnpm exec vp pack
pnpm exec vp test
```

### 2. Verify tarball contents and version with `npm pack --dry-run`

From the repository root (`giwa/`):

```sh
npm pack --dry-run
```

Confirm the tarball summary reports `@tounsoo/giwa` version **`0.0.1`** (`tounsoo-giwa-0.0.1.tgz`, verified at `167` files / `398.3 kB` packed / `2.5 MB` unpacked at `0.0.1` — the exact file count may change if other PRs merge beforehand) containing `dist/index.mjs`, `dist/index.d.mts`, `dist/cli.mjs`, `dist/tokens.css`, `dist/styles.css`, `manifest.json`, `llms.txt`, `patterns/*`, `skills/*`, and `tokens/generated/tokens.catalog.json`, and excluding `RELEASING.md` / `tests/` / `apps/`.

### 3. Log in and publish `0.0.1` once manually

Still from the **repository root** (`giwa/`):

```sh
npm login
npm publish --access public
```

- Complete the interactive npm **2FA prompt** (OTP or passkey) when `npm publish` asks for authentication.
- Do **not** create an npm granular/automation token or add `NPM_TOKEN` to GitHub Secrets.

### 4. Configure npm Trusted Publishing and GitHub repository settings

1. On npm (`https://www.npmjs.com/package/@tounsoo/giwa/access`), open **Trusted Publisher** -> **GitHub Actions** and enter:
   - **Organization or user**: `tounsoo`
   - **Repository**: `giwa`
   - **Workflow filename**: `release.yml` _(basename only — no `.github/workflows/` prefix)_
   - **Environment name**: `npm-release`
2. On GitHub (`tounsoo/giwa`):
   - **Settings -> Environments**: create the environment **`npm-release`** (restrict deployment branches to `main`; optionally add required reviewers).
   - **Settings -> Actions -> General -> Workflow permissions**: enable **"Allow GitHub Actions to create and approve pull requests"** (required so `changesets/action/version@v2` can open/update the `"chore: version packages"` PR).

### 5. Version & changeset state (avoiding duplicate-version publish errors)

- `main` is currently at **`0.0.1`** with three pending `minor` changesets in `.changeset/`:
  - `.changeset/v0-1-0-initial-release.md`
  - `.changeset/giwa-brand-tokens-and-prefix.md`
  - `.changeset/tier1-standard-components.md`
- **Do not** delete or edit those pending changesets, **do not** run `pnpm run changeset:version` locally during the `0.0.1` bootstrap, and **do not** merge the automated `"chore: version packages"` PR (`0.1.0`) until both the manual `0.0.1` publish (Step 3) and Trusted Publisher + `npm-release` setup (Step 4) are complete.
- Because the manual bootstrap publishes **`0.0.1`** and the pending changesets bump `0.0.1 -> 0.1.0`, the first automated OIDC release after merging `"chore: version packages"` publishes **`0.1.0`** cleanly with **zero version collision**.
- **Follow-up code note before merging `"chore: version packages"` (`0.1.0`)**: `GIWA_VERSION` in `src/index.ts` (`"0.0.1"`) is checked against `package.json` by `tests/smoke.test.ts` (and `version` in `src/lint/adapters/eslint.ts` also carries `"0.0.1"`). Once `changeset version` bumps `package.json` to `0.1.0`, `tests/smoke.test.ts` will fail in CI/`pack` until `GIWA_VERSION` is synced in a browser-safe way (for example, static JSON import or build-time/version-script sync — not runtime `node:fs`, since `src/index.ts` is bundled into browser apps).
- Optional cleanup after `0.1.0` publishes: `npm deprecate @tounsoo/giwa@0.0.1 "Initial OIDC bootstrap; use >=0.1.0"`.

## Ongoing Automated Release Flow

1. Feature PRs adding user-facing changes include a changeset created with `pnpm exec changeset`, followed by `pnpm exec vp fmt --write .changeset/*.md` (since `"format": false` disables Changesets' built-in formatter and CI enforces `vp check --deny-warnings` formatting across `.changeset/*.md`).
2. Merging a PR with pending changesets to `main` runs `.github/workflows/release.yml` (`Version Packages`), which executes `pnpm run changeset:version` (`changeset version && pnpm run manifest:build && vp fmt --write --no-error-on-unmatched-pattern CHANGELOG.md package.json`) and opens/updates the `"chore: version packages"` PR.
3. Merging `"chore: version packages"` to `main` (with zero pending changesets) triggers `Verify, Pack & Test (@tounsoo/giwa)` followed by `Publish (@tounsoo/giwa via npm OIDC)`.

# `@tounsoo/giwa` Docs & `--giwa-*` Theme Playground (`apps/docs`)

Next.js static export (`output: "export"` -> `./out`) for **Giwa** hosted on Cloudflare Workers Static Assets (`wrangler.jsonc`, worker name `giwa`, custom domain `giwa.omsoo.design`).

## Contents

- Home & setup overview (`/`), runnable examples showcase (`/examples`), 61 component references (`/components/[name]`), 9 bilingual EN/KO patterns (`/patterns/[id]`) with isolated preview iframes (`/preview/[id]`), and interactive `--giwa-*` Theme Playground (`/playground`) with light/dark APCA contrast checks and DTCG 2025.10 / CSS / TSX export.
- Root metadata synced via `scripts/sync-static.ts` (`/llms.txt`, `/manifest.json`, `/tokens.catalog.json`), Next.js custom `404.html`, and Cloudflare asset headers (`public/_headers`).

## Local Development & Verification

From the repository root:

```bash
pnpm run docs:dev     # packs library + starts Next.js dev server
pnpm run docs:check   # packs library, runs giwa lint, ESLint, Next typecheck, and Vitest suite
pnpm run docs:build   # packs library + builds static export to apps/docs/out
```

From `apps/docs/` (after `pnpm --dir ../.. run pack:lib` or `pnpm --dir ../.. run docs:build`):

```bash
pnpm run cf:dev       # builds static export (requires root dist/) and starts local wrangler dev server
pnpm run cf:dry-run   # verifies wrangler deploy --dry-run against apps/docs/out
```

## Cloudflare Workers Builds Configuration

Deployments are triggered directly through **Cloudflare Workers Builds** (Cloudflare's GitHub App connection). Do **not** add a GitHub Actions deploy workflow or GitHub repository Cloudflare secrets.

Enter the following settings when connecting `tounsoo/giwa` to Worker `giwa`:

| Setting                                     | Value                                                                      | Notes                                                                                                                                              |
| ------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Worker name**                             | `giwa`                                                                     | Defined in `apps/docs/wrangler.jsonc`                                                                                                              |
| **Production branch**                       | `main`                                                                     | Deploys custom domain `https://giwa.omsoo.design` (`custom_domain: true`)                                                                          |
| **Root directory**                          | `apps/docs`                                                                | Isolates `wrangler.jsonc` and deployment steps in the monorepo                                                                                     |
| **Build command**                           | `pnpm --dir ../.. run docs:build`                                          | Runs `pnpm run pack:lib` at workspace root (`dist/`) before `next build` (`apps/docs/out/`)                                                        |
| **Deploy command**                          | `npx wrangler deploy`                                                      | Runs inside `apps/docs` against `apps/docs/wrangler.jsonc`                                                                                         |
| **Non-production branch / Preview command** | `npx wrangler versions upload`                                             | Uploads branch preview URLs (`preview_urls: true`, replacing Workers Builds default `npx wrangler preview`)                                        |
| **GitHub Actions secrets**                  | None                                                                       | Workers Builds uses Cloudflare's GitHub App and auto-provisioned API token; `.github/workflows/release.yml` handles npm OIDC publishing separately |
| **Runtime / Package manager**               | Default Node.js (`24.22.1`, or `NODE_VERSION=22`), Corepack `pnpm@12.21.0` | Matches root `package.json` `engines.node` and `packageManager`; `pnpm-lock.yaml` selects pnpm automatically                                       |

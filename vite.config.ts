import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";

const ROOT = import.meta.dirname;

export default defineConfig({
  lint: {
    ignorePatterns: ["dist/**", "tokens/generated/**", "fixtures/**", "apps/docs/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {
    ignorePatterns: [
      "dist/**",
      "tokens/generated/**",
      "fixtures/**",
      "docs/concept.md",
      "manifest.json",
      "apps/docs/.next/**",
      "apps/docs/out/**",
      "apps/docs/.wrangler/**",
      "apps/docs/next-env.d.ts",
      "apps/docs/public/llms.txt",
      "apps/docs/public/manifest.json",
      "apps/docs/public/tokens.catalog.json",
    ],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
  },
  pack: {
    entry: {
      index: "src/index.ts",
      cli: "src/cli/index.ts",
      "lint/core": "src/lint/core/index.ts",
      "lint/oxlint": "src/lint/adapters/oxlint.ts",
      "lint/vite-plus": "src/lint/adapters/vite-plus.ts",
      "lint/eslint": "src/lint/adapters/eslint.ts",
      "lint/biome": "src/lint/adapters/biome.ts",
      codemod: "src/codemod/index.ts",
    },
    dts: true,
    format: ["esm"],
    sourcemap: true,
    clean: true,
    onSuccess() {
      const distDir = resolve(ROOT, "dist");
      mkdirSync(distDir, { recursive: true });
      const themeCss = readFileSync(resolve(ROOT, "tokens/generated/todae-theme.css"), "utf8");
      const tokensCss = `@layer reset, todae, giwa, app;\n\n${themeCss}`;
      writeFileSync(resolve(distDir, "tokens.css"), tokensCss, "utf8");
      const require = createRequire(import.meta.url);
      const todaeCssPath = require.resolve("@tounsoo/todae/todae.css");
      const todaeCss = readFileSync(todaeCssPath, "utf8");
      const giwaCss = readFileSync(resolve(ROOT, "src/styles/giwa.css"), "utf8");
      const fullStylesCss = [
        "@layer reset, todae, giwa, app;",
        "@layer todae.reset, todae.base, todae.components, todae.theme;",
        todaeCss,
        themeCss,
        giwaCss,
      ].join("\n\n");
      writeFileSync(resolve(distDir, "styles.css"), fullStylesCss, "utf8");
      const cliOut = resolve(distDir, "cli.mjs");
      if (existsSync(cliOut)) {
        chmodSync(cliOut, 0o755);
      }
    },
  },
});

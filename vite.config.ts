import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";

const ROOT = import.meta.dirname;

export default defineConfig({
  lint: {
    ignorePatterns: ["dist/**", "tokens/generated/**", "fixtures/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {
    ignorePatterns: ["dist/**", "tokens/generated/**", "fixtures/**", "docs/concept.md"],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
  },
  pack: {
    entry: ["src/index.ts"],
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
      copyFileSync(resolve(ROOT, "src/styles/giwa.css"), resolve(distDir, "styles.css"));
    },
  },
});

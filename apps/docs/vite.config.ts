import { resolve } from "node:path";
import { defineConfig } from "vite-plus";

const DOCS_DIR = import.meta.dirname;
const GIWA_ROOT = resolve(DOCS_DIR, "../..");

export default defineConfig({
  lint: {
    ignorePatterns: [".next/**", "out/**", ".wrangler/**", "next-env.d.ts", "public/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  plugins: [
    {
      name: "giwa-examples-entry-alias",
      enforce: "pre",
      resolveId(source, importer) {
        if (source === "../index" && importer && importer.includes(`${GIWA_ROOT}/src/examples/`)) {
          return resolve(GIWA_ROOT, "dist/index.mjs");
        }
        return null;
      },
    },
  ],
  oxc: {
    jsx: {
      runtime: "automatic",
    },
  },
  resolve: {
    alias: {
      "@": resolve(DOCS_DIR, "src"),
      "@giwa-examples": resolve(GIWA_ROOT, "src/examples"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});

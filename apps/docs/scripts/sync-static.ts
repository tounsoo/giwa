import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const DOCS_DIR = resolve(import.meta.dirname, "..");
const REPO_ROOT = resolve(DOCS_DIR, "../..");
const PUBLIC_DIR = resolve(DOCS_DIR, "public");

mkdirSync(PUBLIC_DIR, { recursive: true });

const STATIC_EXPORTS: ReadonlyArray<readonly [string, string]> = [
  ["llms.txt", "llms.txt"],
  ["manifest.json", "manifest.json"],
  ["tokens/generated/tokens.catalog.json", "tokens.catalog.json"],
];

for (const [srcRel, destRel] of STATIC_EXPORTS) {
  copyFileSync(resolve(REPO_ROOT, srcRel), resolve(PUBLIC_DIR, destRel));
}

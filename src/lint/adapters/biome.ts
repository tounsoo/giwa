import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BIOME_CAPABILITIES } from "./capabilities";

export { BIOME_CAPABILITIES };

export const BIOME_PLUGIN_FILES = [
  "biome-plugins/giwa-no-raw-todae-primitive.grit",
  "biome-plugins/giwa-confirm-dialog-tone.grit",
  "biome-plugins/giwa-icon-button-label.grit",
  "biome-plugins/giwa-icon-button-children.grit",
  "biome-plugins/giwa-no-deprecated-api.grit",
  "biome-plugins/giwa-no-important.grit",
] as const;

function resolveDefaultPackageRoot(): string {
  let cursor = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i += 1) {
    if (
      existsSync(resolve(cursor, "package.json")) &&
      existsSync(resolve(cursor, "biome-plugins"))
    ) {
      return cursor;
    }
    cursor = dirname(cursor);
  }
  return resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
}

export function getBiomePluginPaths(packageRoot = resolveDefaultPackageRoot()): string[] {
  return BIOME_PLUGIN_FILES.map((relPath) => resolve(packageRoot, relPath));
}

export interface GiwaBiomeConfig {
  readonly linter: { readonly enabled: true };
  readonly plugins: string[];
}

export function createBiomeConfig(packageRoot?: string): GiwaBiomeConfig {
  return {
    linter: { enabled: true },
    plugins: getBiomePluginPaths(packageRoot),
  };
}

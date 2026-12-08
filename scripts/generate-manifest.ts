import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { createServer } from "vite-plus";
import type { GiwaManifest } from "../src/manifest/types";

const ROOT = resolve(import.meta.dirname, "..");

function isRecordValue(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBuildManifestFn(value: unknown): value is (rootDir: string) => GiwaManifest {
  return typeof value === "function";
}

function isSerializeManifestFn(value: unknown): value is (manifest: GiwaManifest) => string {
  return typeof value === "function";
}

async function main(): Promise<void> {
  const checkOnly = process.argv.includes("--check");
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const loaded: unknown = await server.ssrLoadModule(resolve(ROOT, "src/manifest/build.ts"));
    if (!isRecordValue(loaded)) {
      throw new Error("Unexpected module shape from src/manifest/build.ts");
    }
    const buildFn = loaded["buildManifest"];
    const serializeFn = loaded["serializeManifest"];
    if (!isBuildManifestFn(buildFn) || !isSerializeManifestFn(serializeFn)) {
      throw new Error(
        "Expected buildManifest and serializeManifest functions from src/manifest/build.ts",
      );
    }

    const manifest = buildFn(ROOT);
    const expectedText = serializeFn(manifest);
    const manifestPath = resolve(ROOT, "manifest.json");

    if (checkOnly) {
      if (!existsSync(manifestPath)) {
        console.error("manifest.json is missing. Run pnpm exec vp run manifest:build.");
        process.exitCode = 1;
        return;
      }
      const currentText = readFileSync(manifestPath, "utf8");
      if (currentText !== expectedText) {
        console.error("manifest.json is out of date. Run pnpm exec vp run manifest:build.");
        process.exitCode = 1;
        return;
      }
      return;
    }

    writeFileSync(manifestPath, expectedText, "utf8");
    console.log(`Wrote ${manifestPath}`);
  } finally {
    await server.close();
  }
}

await main();

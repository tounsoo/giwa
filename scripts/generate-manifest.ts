import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { createServer } from "vite-plus";

const ROOT = resolve(import.meta.dirname, "..");

async function main(): Promise<void> {
  const checkOnly = process.argv.includes("--check");
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const mod: Record<string, unknown> = await server.ssrLoadModule(
      resolve(ROOT, "src/manifest/build.ts"),
    );
    const buildManifest = mod["buildManifest"];
    const serializeManifest = mod["serializeManifest"];
    if (typeof buildManifest !== "function" || typeof serializeManifest !== "function") {
      throw new Error(
        "Expected buildManifest and serializeManifest functions from src/manifest/build.ts",
      );
    }

    const manifest = buildManifest(ROOT);
    const expectedText = String(serializeManifest(manifest));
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

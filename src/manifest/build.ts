import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseSync } from "oxc-parser";
import { GIWA_RULES } from "../lint/core/index";
import { asString, isRecord } from "../utils/isRecord";
import { GIWA_COMPONENT_SPECS } from "./components";
import type { GiwaManifest, PatternSummary, ReexportedPrimitiveSpec } from "./types";

function readJsonRecord(filePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
  if (!isRecord(parsed)) {
    throw new Error(`Expected JSON object in ${filePath}`);
  }
  return parsed;
}

function collectExportedComponentNamesFromFile(rootDir: string, relPath: string): string[] {
  const filePath = resolve(rootDir, relPath);
  const source = readFileSync(filePath, "utf8");
  const parsed = parseSync(relPath, source, { lang: "ts" });
  const names: string[] = [];
  if (!isRecord(parsed.program) || !Array.isArray(parsed.program["body"])) {
    return names;
  }
  for (const stmt of parsed.program["body"]) {
    if (!isRecord(stmt) || stmt["type"] !== "ExportNamedDeclaration") continue;
    if (stmt["exportKind"] === "type") continue;
    const specifiers = stmt["specifiers"];
    if (!Array.isArray(specifiers)) continue;
    for (const spec of specifiers) {
      if (!isRecord(spec) || spec["exportKind"] === "type") continue;
      const exported = spec["exported"];
      const name =
        isRecord(exported) && typeof exported["name"] === "string" ? exported["name"] : "";
      if (/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
        names.push(name);
      }
    }
  }
  return [...new Set(names)].sort();
}

function collectExportedComponentNames(rootDir: string): string[] {
  return collectExportedComponentNamesFromFile(rootDir, "src/index.ts");
}

function buildReexportedPrimitives(rootDir: string): ReexportedPrimitiveSpec[] {
  const primitiveNames = collectExportedComponentNamesFromFile(rootDir, "src/primitives.ts");
  const schemaPath = resolve(rootDir, "node_modules/@tounsoo/todae/schema/components.json");
  const schemaDoc = existsSync(schemaPath) ? readJsonRecord(schemaPath) : {};
  const schemaEntries = Array.isArray(schemaDoc["components"]) ? schemaDoc["components"] : [];

  return primitiveNames.map((name) => {
    const matching = schemaEntries.filter((entry): entry is Record<string, unknown> => {
      if (!isRecord(entry)) return false;
      const entryName = entry["name"];
      return (
        typeof entryName === "string" && (entryName === name || entryName.startsWith(`${name}.`))
      );
    });
    const rootEntry =
      matching.find((entry) => entry["name"] === `${name}.Root`) ??
      matching.find((entry) => entry["name"] === name) ??
      matching[0];
    const summaryRaw =
      rootEntry && typeof rootEntry["description"] === "string"
        ? rootEntry["description"].trim()
        : "";
    const summary =
      summaryRaw.length > 0
        ? summaryRaw
        : `Foundation ${name} primitive re-exported from @tounsoo/todae.`;
    const parts = matching
      .map((entry) => asString(entry["name"]))
      .filter((part) => part.length > 0)
      .sort((a, b) => {
        if (a === `${name}.Root` || a === name) return -1;
        if (b === `${name}.Root` || b === name) return 1;
        return a.localeCompare(b);
      });

    return {
      name,
      importPath: "@tounsoo/giwa",
      todaeExport: name,
      summary,
      parts,
    };
  });
}

function loadPatternSummaries(rootDir: string): PatternSummary[] {
  const patternsDir = resolve(rootDir, "patterns");
  if (!existsSync(patternsDir)) return [];

  const summaries: PatternSummary[] = [];
  const files = readdirSync(patternsDir)
    .filter((file) => file.endsWith(".json"))
    .sort();
  for (const file of files) {
    const raw = readJsonRecord(join(patternsDir, file));
    const titleRaw = raw["title"];
    const docsRaw = raw["docsPath"];
    const anatomyRaw = raw["anatomy"];
    const componentsRaw = raw["components"];
    const rulesRaw = raw["rules"];
    const tierRaw = raw["tier"];
    if (tierRaw !== "v0" && tierRaw !== "v1") {
      throw new Error(`Invalid pattern tier "${String(tierRaw)}" in patterns/${file}`);
    }
    if (!isRecord(titleRaw) || !isRecord(docsRaw)) continue;

    summaries.push({
      id: asString(raw["id"], file.replace(/\.json$/, "")),
      tier: tierRaw,
      title: {
        en: asString(titleRaw["en"]),
        ko: asString(titleRaw["ko"]),
      },
      summary: asString(raw["summary"]),
      anatomy: Array.isArray(anatomyRaw) ? anatomyRaw.map((step) => asString(step)) : [],
      components: Array.isArray(componentsRaw) ? componentsRaw.map((c) => asString(c)) : [],
      rules: Array.isArray(rulesRaw) ? rulesRaw.map((rule) => asString(rule)) : [],
      docsPath: {
        en: asString(docsRaw["en"]),
        ko: asString(docsRaw["ko"]),
      },
      skillPath: asString(raw["skillPath"]),
      examplePath: asString(raw["examplePath"]),
    });
  }
  return summaries;
}

export function buildManifest(rootDir: string): GiwaManifest {
  const pkg = readJsonRecord(resolve(rootDir, "package.json"));
  const deps = pkg["dependencies"];
  const exportsField = pkg["exports"];
  const todaeVersion =
    isRecord(deps) && typeof deps["@tounsoo/todae"] === "string" ? deps["@tounsoo/todae"] : "0.0.0";

  const exportedNames = collectExportedComponentNames(rootDir);
  const specNames = GIWA_COMPONENT_SPECS.map((c) => c.name).sort();
  if (exportedNames.join(",") !== specNames.join(",")) {
    throw new Error(
      `Manifest component specs out of sync with src/index.ts exports.\nExpected: ${exportedNames.join(", ")}\nGot: ${specNames.join(", ")}`,
    );
  }

  for (const spec of GIWA_COMPONENT_SPECS) {
    const docAbs = resolve(rootDir, spec.docsPath);
    if (!existsSync(docAbs)) {
      throw new Error(`Missing component doc referenced by manifest: ${spec.docsPath}`);
    }
  }

  const patterns = loadPatternSummaries(rootDir);
  for (const pattern of patterns) {
    const requiredPaths = [
      ["docsPath.en", pattern.docsPath.en],
      ["docsPath.ko", pattern.docsPath.ko],
      ["skillPath", pattern.skillPath],
      ["examplePath", pattern.examplePath],
    ] as const;
    for (const [label, relPath] of requiredPaths) {
      if (!relPath || !existsSync(resolve(rootDir, relPath))) {
        throw new Error(
          `Missing or empty pattern ${label} for "${pattern.id}": ${relPath || "(empty)"}`,
        );
      }
    }
  }

  const catalog = readJsonRecord(resolve(rootDir, "tokens/generated/tokens.catalog.json"));
  const tokenList = Array.isArray(catalog["tokens"]) ? catalog["tokens"] : [];
  const layoutRoles: string[] = [];
  const typeRoleSet = new Set<string>(["body", "label"]);
  for (const entry of tokenList) {
    if (!isRecord(entry)) continue;
    const tokenPath = typeof entry["path"] === "string" ? entry["path"] : "";
    const cssVar = typeof entry["cssVar"] === "string" ? entry["cssVar"] : "";
    if (tokenPath.startsWith("giwa.layout.") && cssVar && !layoutRoles.includes(cssVar)) {
      layoutRoles.push(cssVar);
    } else if (tokenPath.startsWith("giwa.type.")) {
      const roleSegment = tokenPath.split(".")[2];
      if (roleSegment) typeRoleSet.add(roleSegment);
    }
  }
  layoutRoles.sort();
  const preferredOrder = ["display", "headline", "title", "body", "label", "caption"];
  const typeRoles = [...typeRoleSet].sort((a, b) => {
    const ai = preferredOrder.indexOf(a);
    const bi = preferredOrder.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });

  const reexportedPrimitives = buildReexportedPrimitives(rootDir);

  return {
    schemaVersion: 1,
    packageName: asString(pkg["name"], "@tounsoo/giwa"),
    version: asString(pkg["version"], "0.0.1"),
    todaeVersion,
    exports: isRecord(exportsField) ? exportsField : {},
    components: GIWA_COMPONENT_SPECS,
    reexportedPrimitives,
    patterns,
    rules: GIWA_RULES,
    tokens: {
      catalogPath: "tokens/generated/tokens.catalog.json",
      cssSubpath: "@tounsoo/giwa/tokens.css",
      stylesSubpath: "@tounsoo/giwa/styles.css",
      layoutRoles,
      typeRoles,
      totalTokens: tokenList.length,
    },
  };
}

export function serializeManifest(manifest: GiwaManifest): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

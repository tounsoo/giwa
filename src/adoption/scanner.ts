import { readFileSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import { parseSync } from "oxc-parser";
import { collectLintFiles, lintText } from "../lint/core/engine";
import { GIWA_COMPONENT_SPECS } from "../manifest/components";
import { isRecord } from "../utils/isRecord";

export interface AdoptionFileReport {
  readonly filePath: string;
  readonly kind: "ts" | "css";
  readonly giwaUsages: number;
  readonly rawPrimitiveViolations: number;
  readonly deprecatedApiViolations: number;
  readonly cssViolations: number;
  readonly otherLintViolations: number;
  readonly totalIssues: number;
}

export interface AdoptionTotals {
  readonly filesScanned: number;
  readonly tsFiles: number;
  readonly cssFiles: number;
  readonly giwaUsages: number;
  readonly rawPrimitiveViolations: number;
  readonly deprecatedApiViolations: number;
  readonly cssViolations: number;
  readonly otherLintViolations: number;
  readonly totalLintIssues: number;
  readonly adoptionPercent: number;
}

export interface AdoptionReport {
  readonly rootDir: string;
  readonly totals: AdoptionTotals;
  readonly giwaComponentsDetected: Readonly<Record<string, number>>;
  readonly files: readonly AdoptionFileReport[];
}

const GIWA_COMPONENT_NAMES = new Set(GIWA_COMPONENT_SPECS.map((spec) => spec.name));

interface GiwaImportBinding {
  readonly exported: string;
  readonly isNamespace: boolean;
}

function detectLang(filePath: string): "ts" | "tsx" | "js" | "jsx" {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".tsx") return "tsx";
  if (ext === ".jsx") return "jsx";
  if (ext === ".js" || ext === ".mjs" || ext === ".cjs") return "js";
  return "ts";
}

function walkAst(node: unknown, visitor: (entry: Record<string, unknown>) => void): void {
  if (Array.isArray(node)) {
    for (const item of node) walkAst(item, visitor);
    return;
  }
  if (!isRecord(node)) return;
  visitor(node);
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || key === "span" || key === "loc") continue;
    if (value && typeof value === "object") {
      walkAst(value, visitor);
    }
  }
}

function collectGiwaImportBindings(
  program: Record<string, unknown>,
): Map<string, GiwaImportBinding> {
  const bindings = new Map<string, GiwaImportBinding>();
  const body = program["body"];
  if (!Array.isArray(body)) return bindings;

  for (const stmt of body) {
    if (!isRecord(stmt) || stmt["type"] !== "ImportDeclaration") continue;
    if (stmt["importKind"] === "type") continue;
    const sourceNode = stmt["source"];
    if (!isRecord(sourceNode) || typeof sourceNode["value"] !== "string") continue;

    const pkgName = sourceNode["value"];
    if (pkgName !== "@tounsoo/giwa" && !pkgName.startsWith("@tounsoo/giwa/")) continue;

    const specifiers = stmt["specifiers"];
    if (!Array.isArray(specifiers)) continue;

    for (const spec of specifiers) {
      if (!isRecord(spec) || spec["importKind"] === "type") continue;
      const specType = spec["type"];
      const local = spec["local"];
      const localName = isRecord(local) && typeof local["name"] === "string" ? local["name"] : null;
      if (!localName) continue;

      if (specType === "ImportNamespaceSpecifier") {
        bindings.set(localName, { exported: "*", isNamespace: true });
      } else if (specType === "ImportSpecifier") {
        const imported = spec["imported"];
        const exportedName =
          isRecord(imported) && typeof imported["name"] === "string"
            ? imported["name"]
            : isRecord(imported) && typeof imported["value"] === "string"
              ? imported["value"]
              : null;
        if (exportedName) {
          bindings.set(localName, { exported: exportedName, isNamespace: false });
        }
      }
    }
  }

  return bindings;
}

function resolveGiwaComponentFromOpening(
  nameNode: unknown,
  bindings: ReadonlyMap<string, GiwaImportBinding>,
): string | null {
  if (!isRecord(nameNode)) return null;
  if (nameNode["type"] === "JSXIdentifier" && typeof nameNode["name"] === "string") {
    const binding = bindings.get(nameNode["name"]);
    if (!binding || binding.isNamespace) return null;
    return GIWA_COMPONENT_NAMES.has(binding.exported) ? binding.exported : null;
  }
  if (nameNode["type"] === "JSXMemberExpression") {
    const obj = nameNode["object"];
    const prop = nameNode["property"];
    if (
      isRecord(obj) &&
      obj["type"] === "JSXIdentifier" &&
      typeof obj["name"] === "string" &&
      isRecord(prop) &&
      prop["type"] === "JSXIdentifier" &&
      typeof prop["name"] === "string"
    ) {
      const binding = bindings.get(obj["name"]);
      if (binding?.isNamespace && GIWA_COMPONENT_NAMES.has(prop["name"])) {
        return prop["name"];
      }
    }
  }
  return null;
}

function countGiwaUsagesInTs(
  source: string,
  filePath: string,
  counts: Record<string, number>,
): number {
  const parsed = parseSync(filePath, source, { lang: detectLang(filePath) });
  if (!isRecord(parsed.program)) return 0;

  const giwaBindings = collectGiwaImportBindings(parsed.program);
  if (giwaBindings.size === 0) return 0;

  let localCount = 0;
  walkAst(parsed.program, (node) => {
    if (node["type"] === "JSXOpeningElement") {
      const resolvedComponent = resolveGiwaComponentFromOpening(node["name"], giwaBindings);
      if (resolvedComponent) {
        localCount += 1;
        counts[resolvedComponent] = (counts[resolvedComponent] ?? 0) + 1;
      }
    }
  });

  return localCount;
}

export function scanAdoption(targets: readonly string[], rootDir = process.cwd()): AdoptionReport {
  const resolvedTargets = targets.map((t) => resolve(rootDir, t));
  const files = collectLintFiles(resolvedTargets.length > 0 ? resolvedTargets : [rootDir]);

  let tsFiles = 0;
  let cssFiles = 0;
  let giwaUsages = 0;
  let rawPrimitiveViolations = 0;
  let deprecatedApiViolations = 0;
  let cssViolations = 0;
  let otherLintViolations = 0;

  const giwaComponentsDetected: Record<string, number> = {};
  const fileReports: AdoptionFileReport[] = [];

  for (const absPath of files) {
    const source = readFileSync(absPath, "utf8");
    const isCss = extname(absPath).toLowerCase() === ".css";
    if (isCss) {
      cssFiles += 1;
    } else {
      tsFiles += 1;
    }

    const fileGiwaUsages = isCss ? 0 : countGiwaUsagesInTs(source, absPath, giwaComponentsDetected);
    const diagnostics = lintText(source, absPath);

    let fileRaw = 0;
    let fileDep = 0;
    let fileCss = 0;
    let fileOther = 0;

    for (const diag of diagnostics) {
      if (diag.ruleId === "giwa/no-raw-todae-primitive") {
        fileRaw += 1;
      } else if (diag.ruleId === "giwa/no-deprecated-api") {
        fileDep += 1;
      } else if (
        diag.ruleId === "giwa/no-raw-spacing" ||
        diag.ruleId === "giwa/no-raw-color" ||
        diag.ruleId === "giwa/no-important"
      ) {
        fileCss += 1;
      } else {
        fileOther += 1;
      }
    }

    giwaUsages += fileGiwaUsages;
    rawPrimitiveViolations += fileRaw;
    deprecatedApiViolations += fileDep;
    cssViolations += fileCss;
    otherLintViolations += fileOther;

    fileReports.push({
      filePath: relative(rootDir, absPath) || absPath,
      kind: isCss ? "css" : "ts",
      giwaUsages: fileGiwaUsages,
      rawPrimitiveViolations: fileRaw,
      deprecatedApiViolations: fileDep,
      cssViolations: fileCss,
      otherLintViolations: fileOther,
      totalIssues: diagnostics.length,
    });
  }

  const totalLintIssues =
    rawPrimitiveViolations + deprecatedApiViolations + cssViolations + otherLintViolations;
  const componentDenominator = giwaUsages + rawPrimitiveViolations;
  const adoptionPercent =
    componentDenominator === 0
      ? totalLintIssues === 0
        ? 100
        : 0
      : Math.round((giwaUsages / componentDenominator) * 1000) / 10;

  return {
    rootDir,
    totals: {
      filesScanned: files.length,
      tsFiles,
      cssFiles,
      giwaUsages,
      rawPrimitiveViolations,
      deprecatedApiViolations,
      cssViolations,
      otherLintViolations,
      totalLintIssues,
      adoptionPercent,
    },
    giwaComponentsDetected,
    files: fileReports,
  };
}

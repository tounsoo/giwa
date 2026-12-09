import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Marked, Renderer } from "marked";
import type { ExampleId } from "./exampleRegistry";

function resolveRepoRoot(): string {
  const candidates: string[] = [];
  if (typeof import.meta.dirname === "string") {
    candidates.push(resolve(import.meta.dirname, "../../../.."));
  }
  let dir = process.cwd();
  for (let i = 0; i < 6; i += 1) {
    candidates.push(dir);
    dir = resolve(dir, "..");
  }
  for (const candidate of candidates) {
    if (
      existsSync(resolve(candidate, "manifest.json")) &&
      existsSync(resolve(candidate, "docs/components"))
    ) {
      return candidate;
    }
  }
  throw new Error("Unable to locate Giwa repository root containing manifest.json");
}

const REPO_ROOT = resolveRepoRoot();

export interface ManifestComponentEntry {
  readonly name: string;
  readonly importPath: string;
  readonly category: string;
  readonly summary: string;
  readonly docsPath: string;
  readonly todaePrimitives?: readonly string[];
  readonly requiredProps?: readonly string[];
  readonly optionalProps?: readonly string[];
  readonly slots?: readonly string[];
  readonly accessibility?: readonly string[];
  readonly rules?: readonly string[];
  readonly examples?: readonly string[];
}

export interface ManifestPatternEntry {
  readonly id: ExampleId;
  readonly tier: "v0" | "v1";
  readonly title: {
    readonly en: string;
    readonly ko: string;
  };
  readonly summary: string;
  readonly anatomy: readonly string[];
  readonly components: readonly string[];
  readonly rules: readonly string[];
  readonly docsPath: {
    readonly en: string;
    readonly ko: string;
  };
  readonly skillPath: string;
  readonly examplePath: string;
}

export interface ManifestRuleEntry {
  readonly id: string;
  readonly target: string;
  readonly fixable: boolean;
  readonly summary: string;
  readonly fixHint?: string;
  readonly docsPath?: string;
}

export interface GiwaManifest {
  readonly schemaVersion: number | string;
  readonly packageName: string;
  readonly version: string;
  readonly todaeVersion: string;
  readonly exports: Readonly<Record<string, unknown>>;
  readonly components: readonly ManifestComponentEntry[];
  readonly reexportedPrimitives: readonly string[];
  readonly patterns: readonly ManifestPatternEntry[];
  readonly rules: readonly ManifestRuleEntry[];
  readonly tokens: {
    readonly catalogPath: string;
    readonly cssSubpath: string;
    readonly stylesSubpath: string;
    readonly layoutRoles: readonly string[];
    readonly typeRoles: readonly string[];
    readonly totalTokens: number;
  };
}

export interface ComponentDocItem extends ManifestComponentEntry {
  readonly rawMarkdown: string;
  readonly docHtml: string;
}

export interface PatternDocItem extends ManifestPatternEntry {
  readonly enMarkdown: string;
  readonly koMarkdown: string;
  readonly enHtml: string;
  readonly koHtml: string;
  readonly exampleCode: string;
}

export interface ExampleDocItem {
  readonly id: ExampleId;
  readonly tier: "v0" | "v1";
  readonly title: { readonly en: string; readonly ko: string };
  readonly summary: string;
  readonly filePath: string;
  readonly code: string;
}

export function rewriteDocHref(href: string): string {
  const trimmed = href.trim();
  if (/^(https?:|mailto:|#)/.test(trimmed)) {
    return trimmed;
  }

  const componentMatch =
    /^(?:\.\/|(?:\.\.\/)*docs\/components\/|\.\.\/components\/)([A-Za-z0-9_-]+)\.md(#.*)?$/.exec(
      trimmed,
    );
  if (componentMatch?.[1]) {
    return `/components/${componentMatch[1]}${componentMatch[2] ?? ""}`;
  }

  const patternMatch = /^(?:\.\.\/)*patterns\/(?:en|ko)\/([a-z0-9-]+)\.md(#.*)?$/.exec(trimmed);
  if (patternMatch?.[1]) {
    return `/patterns/${patternMatch[1]}${patternMatch[2] ?? ""}`;
  }

  const relativePatternMatch = /^\.\/([a-z0-9-]+)\.md(#.*)?$/.exec(trimmed);
  if (relativePatternMatch?.[1] && relativePatternMatch[1].includes("-")) {
    return `/patterns/${relativePatternMatch[1]}${relativePatternMatch[2] ?? ""}`;
  }

  return trimmed;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderMarkdownToHtml(markdown: string): string {
  const renderer = new Renderer();
  renderer.link = function ({ href, title, tokens }) {
    const label = this.parser.parseInline(tokens);
    const resolved = href ? rewriteDocHref(href) : "";
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    const isExternal = /^https?:\/\//.test(resolved);
    const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${escapeHtml(resolved)}"${titleAttr}${externalAttrs}>${label}</a>`;
  };

  const instance = new Marked({ gfm: true, breaks: false, renderer });
  const parsed = instance.parse(markdown);
  if (typeof parsed !== "string") {
    throw new Error("Expected synchronous markdown output from marked");
  }
  return parsed;
}

let cachedManifest: GiwaManifest | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isExampleId(value: unknown): value is ExampleId {
  switch (value) {
    case "forms-and-validation":
    case "empty-loading-error":
    case "navigation-and-app-shell":
    case "data-tables-and-lists":
    case "dialogs-and-confirmation":
    case "notifications-and-toasts":
    case "search-and-filter":
    case "settings":
    case "onboarding":
      return true;
    default:
      return false;
  }
}

function isManifestComponentEntry(value: unknown): value is ManifestComponentEntry {
  return (
    isRecord(value) &&
    typeof value["name"] === "string" &&
    typeof value["importPath"] === "string" &&
    typeof value["category"] === "string" &&
    typeof value["summary"] === "string" &&
    typeof value["docsPath"] === "string"
  );
}

function isManifestPatternEntry(value: unknown): value is ManifestPatternEntry {
  if (!isRecord(value) || !isExampleId(value["id"])) return false;
  if (value["tier"] !== "v0" && value["tier"] !== "v1") return false;
  const title = value["title"];
  const docsPath = value["docsPath"];
  return (
    isRecord(title) &&
    typeof title["en"] === "string" &&
    typeof title["ko"] === "string" &&
    typeof value["summary"] === "string" &&
    isStringArray(value["anatomy"]) &&
    isStringArray(value["components"]) &&
    isStringArray(value["rules"]) &&
    isRecord(docsPath) &&
    typeof docsPath["en"] === "string" &&
    typeof docsPath["ko"] === "string" &&
    typeof value["skillPath"] === "string" &&
    typeof value["examplePath"] === "string"
  );
}

function isManifestRuleEntry(value: unknown): value is ManifestRuleEntry {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["target"] === "string" &&
    typeof value["fixable"] === "boolean" &&
    typeof value["summary"] === "string"
  );
}

function isGiwaManifest(value: unknown): value is GiwaManifest {
  if (!isRecord(value)) return false;
  const tokens = value["tokens"];
  const schemaVersion = value["schemaVersion"];
  return (
    (typeof schemaVersion === "number" || typeof schemaVersion === "string") &&
    typeof value["packageName"] === "string" &&
    typeof value["version"] === "string" &&
    typeof value["todaeVersion"] === "string" &&
    isRecord(value["exports"]) &&
    Array.isArray(value["components"]) &&
    value["components"].every(isManifestComponentEntry) &&
    isStringArray(value["reexportedPrimitives"]) &&
    Array.isArray(value["patterns"]) &&
    value["patterns"].every(isManifestPatternEntry) &&
    Array.isArray(value["rules"]) &&
    value["rules"].every(isManifestRuleEntry) &&
    isRecord(tokens) &&
    typeof tokens["catalogPath"] === "string" &&
    typeof tokens["cssSubpath"] === "string" &&
    typeof tokens["stylesSubpath"] === "string" &&
    isStringArray(tokens["layoutRoles"]) &&
    isStringArray(tokens["typeRoles"]) &&
    typeof tokens["totalTokens"] === "number"
  );
}

export function getManifest(): GiwaManifest {
  if (!cachedManifest) {
    const parsed: unknown = JSON.parse(readFileSync(resolve(REPO_ROOT, "manifest.json"), "utf8"));
    if (!isGiwaManifest(parsed)) {
      throw new Error("Invalid manifest.json structure for @tounsoo/giwa-docs");
    }
    cachedManifest = parsed;
  }
  return cachedManifest;
}

export function getAllComponents(): readonly ComponentDocItem[] {
  const manifest = getManifest();
  return manifest.components.map((entry) => {
    const rawMarkdown = readFileSync(resolve(REPO_ROOT, entry.docsPath), "utf8");
    return {
      ...entry,
      rawMarkdown,
      docHtml: renderMarkdownToHtml(rawMarkdown),
    };
  });
}

export function getComponentDoc(name: string): ComponentDocItem | undefined {
  return getAllComponents().find((item) => item.name === name);
}

export function getAllPatterns(): readonly PatternDocItem[] {
  const manifest = getManifest();
  return manifest.patterns.map((entry) => {
    const enMarkdown = readFileSync(resolve(REPO_ROOT, entry.docsPath.en), "utf8");
    const koMarkdown = readFileSync(resolve(REPO_ROOT, entry.docsPath.ko), "utf8");
    const rawExampleCode = readFileSync(resolve(REPO_ROOT, entry.examplePath), "utf8");
    const exampleCode = rawExampleCode.replace(/from ["']\.\.\/index["']/g, 'from "@tounsoo/giwa"');
    return {
      ...entry,
      enMarkdown,
      koMarkdown,
      enHtml: renderMarkdownToHtml(enMarkdown),
      koHtml: renderMarkdownToHtml(koMarkdown),
      exampleCode,
    };
  });
}

export function getPatternDoc(id: string): PatternDocItem | undefined {
  return getAllPatterns().find((item) => item.id === id);
}

export function getAllExamples(): readonly ExampleDocItem[] {
  return getAllPatterns().map((pattern) => ({
    id: pattern.id,
    tier: pattern.tier,
    title: pattern.title,
    summary: pattern.summary,
    filePath: pattern.examplePath,
    code: pattern.exampleCode,
  }));
}

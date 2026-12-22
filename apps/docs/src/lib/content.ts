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

export interface ManifestPropEntry {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly defaultValue?: string;
  readonly description: string;
}

export interface ManifestSlotEntry {
  readonly name: string;
  readonly description: string;
}

export interface ManifestComponentEntry {
  readonly name: string;
  readonly importPath: string;
  readonly category: string;
  readonly summary: string;
  readonly docsPath: string;
  readonly todaePrimitives: readonly string[];
  readonly props: readonly ManifestPropEntry[];
  readonly slots: readonly ManifestSlotEntry[];
  readonly a11y: readonly string[];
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
    readonly radiusRoles: readonly string[];
    readonly shadowRoles: readonly string[];
    readonly surfaceRoles: readonly string[];
    readonly typeRoles: readonly string[];
    readonly totalTokens: number;
  };
}

export interface ComponentDocItem extends ManifestComponentEntry {
  readonly requiredProps: readonly string[];
  readonly relatedRules: readonly string[];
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

function hasControlChars(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

export function rewriteDocHref(href: string): string | null {
  const trimmed = href.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return null;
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

  if (/^(https?:|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("#")) {
    return trimmed;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return null;
}

function isSafeImageSrc(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed || hasControlChars(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  return trimmed.startsWith("/") && !trimmed.startsWith("//");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export interface RenderMarkdownOptions {
  readonly stripLeadingH1?: boolean;
  readonly headingLevelOffset?: number;
}

export function renderMarkdownToHtml(
  markdown: string,
  options: RenderMarkdownOptions = {},
): string {
  const stripLeadingH1 = options.stripLeadingH1 ?? true;
  const headingLevelOffset = options.headingLevelOffset ?? 0;
  const source = stripLeadingH1 ? markdown.replace(/^\uFEFF?# [^\n]+\r?\n+/, "") : markdown;

  const renderer = new Renderer();
  renderer.html = function ({ text }) {
    return escapeHtml(text);
  };
  renderer.heading = function ({ tokens, depth }) {
    const level = Math.min(6, Math.max(1, depth + headingLevelOffset));
    const inner = this.parser.parseInline(tokens);
    return `<h${String(level)}>${inner}</h${String(level)}>\n`;
  };
  renderer.image = function ({ href, title, text }) {
    if (!href || !isSafeImageSrc(href)) {
      return escapeHtml(text);
    }
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    return `<img src="${escapeHtml(href.trim())}" alt="${escapeHtml(text)}"${titleAttr} />`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const label = this.parser.parseInline(tokens);
    const resolved = href ? rewriteDocHref(href) : null;
    if (!resolved) {
      return label;
    }
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    const isExternal = /^https?:\/\//i.test(resolved);
    const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${escapeHtml(resolved)}"${titleAttr}${externalAttrs}>${label}</a>`;
  };

  const instance = new Marked({ gfm: true, breaks: false, renderer });
  const parsed = instance.parse(source);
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

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === "string";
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

function isManifestPropEntry(value: unknown): value is ManifestPropEntry {
  return (
    isRecord(value) &&
    typeof value["name"] === "string" &&
    typeof value["type"] === "string" &&
    typeof value["required"] === "boolean" &&
    isOptionalString(value["defaultValue"]) &&
    typeof value["description"] === "string"
  );
}

function isManifestSlotEntry(value: unknown): value is ManifestSlotEntry {
  return (
    isRecord(value) && typeof value["name"] === "string" && typeof value["description"] === "string"
  );
}

function isManifestComponentEntry(value: unknown): value is ManifestComponentEntry {
  return (
    isRecord(value) &&
    typeof value["name"] === "string" &&
    typeof value["importPath"] === "string" &&
    typeof value["category"] === "string" &&
    typeof value["summary"] === "string" &&
    typeof value["docsPath"] === "string" &&
    isStringArray(value["todaePrimitives"]) &&
    Array.isArray(value["props"]) &&
    value["props"].every(isManifestPropEntry) &&
    Array.isArray(value["slots"]) &&
    value["slots"].every(isManifestSlotEntry) &&
    isStringArray(value["a11y"])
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
    typeof value["summary"] === "string" &&
    isOptionalString(value["fixHint"]) &&
    isOptionalString(value["docsPath"])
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
    isStringArray(tokens["radiusRoles"]) &&
    isStringArray(tokens["shadowRoles"]) &&
    isStringArray(tokens["surfaceRoles"]) &&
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

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getAllComponents(): readonly ComponentDocItem[] {
  const manifest = getManifest();
  return manifest.components.map((entry) => {
    const rawMarkdown = readFileSync(resolve(REPO_ROOT, entry.docsPath), "utf8");
    const nameRegex = new RegExp(`\\b${escapeRegExp(entry.name)}\\b`);
    const relatedRules = manifest.rules
      .filter(
        (rule) =>
          rule.docsPath === entry.docsPath ||
          (typeof rule.fixHint === "string" && nameRegex.test(rule.fixHint)),
      )
      .map((rule) => rule.id);
    const requiredProps = entry.props.filter((prop) => prop.required).map((prop) => prop.name);
    return {
      ...entry,
      requiredProps,
      relatedRules,
      rawMarkdown,
      docHtml: renderMarkdownToHtml(rawMarkdown, { stripLeadingH1: true }),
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
      enHtml: renderMarkdownToHtml(enMarkdown, { stripLeadingH1: true, headingLevelOffset: 1 }),
      koHtml: renderMarkdownToHtml(koMarkdown, { stripLeadingH1: true, headingLevelOffset: 1 }),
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

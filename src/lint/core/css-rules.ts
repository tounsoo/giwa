import postcss from "postcss";
import {
  computeLineStarts,
  extractIgnoreDirectives,
  isLineIgnored,
  type ParsedCommentToken,
} from "./ignore";
import type { GiwaRuleId, LintDiagnostic, LintOptions, TextEdit } from "./types";

const HAIRLINE_PROP_RE = /^(?:border|outline|column-rule)/i;
const TRANSITION_PROP_RE = /^transition(?:-property)?$/i;
const TIMING_PROP_RE = /^(?:transition|animation)(?:-timing-function)?$/i;
const TRANSITION_ALL_RE = /(?<![\w-])all(?![\w-])/i;
const EASE_IN_RE = /(?<![\w-])ease-in(?![\w-])/gi;
const SPACING_UNIT_RE = /(?<![\w.-])(-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem))\b/gi;
const HEX_COLOR_RE = /(?<![\w-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const FUNC_COLOR_RE =
  /(?<![\w-])(?:(?:rgba?|hsla?|oklch|oklab|lch|lab|hwb)\s*\([^)]*\)|color\s*\(\s*(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?)\b[^)]*\))/gi;

function maskCssVarReferences(value: string): string {
  return value
    .replace(/\burl\s*\([^)]*\)/gi, "url()")
    .replace(/\bvar\s*\(\s*--[a-zA-Z0-9_-]+\s*\)/g, "__GIWA_VAR__")
    .replace(/\bvar\s*\(\s*--[a-zA-Z0-9_-]+/g, "var(");
}

function maskPreservingLength(slice: string): string {
  return slice
    .replace(/\/\*[\s\S]*?\*\//g, (match) => " ".repeat(match.length))
    .replace(/\bvar\s*\(\s*--[a-zA-Z0-9_-]+\s*\)/g, (match) => " ".repeat(match.length))
    .replace(/\bvar\s*\(\s*--[a-zA-Z0-9_-]+/g, (match) => " ".repeat(match.length));
}

function findEaseInMatches(
  source: string,
  decl: postcss.Declaration,
): { literal: string; fix?: TextEdit }[] {
  const startOffset = decl.source?.start?.offset;
  const endOffset = decl.source?.end?.offset;
  if (typeof startOffset === "number" && typeof endOffset === "number") {
    const slice = source.slice(startOffset, endOffset);
    const maskedSlice = maskPreservingLength(slice);
    const colonIndex = maskedSlice.indexOf(":");
    if (colonIndex !== -1) {
      const valueSlice = maskedSlice.slice(colonIndex + 1);
      const matches: { literal: string; fix: TextEdit }[] = [];
      for (const match of valueSlice.matchAll(EASE_IN_RE)) {
        const absStart = startOffset + colonIndex + 1 + match.index;
        const absEnd = absStart + match[0].length;
        matches.push({
          literal: match[0],
          fix: { start: absStart, end: absEnd, text: "var(--giwa-motion-easing-exit)" },
        });
      }
      return matches;
    }
  }

  const maskedValue = maskCssVarReferences(decl.value);
  return [...maskedValue.matchAll(EASE_IN_RE)].map((match) => ({ literal: match[0] }));
}

function findImportantEdit(
  source: string,
  decl: postcss.Declaration,
  lineStarts: readonly number[],
  ignoredByLine: ReadonlyMap<number, ReadonlySet<GiwaRuleId>>,
): TextEdit | undefined {
  const startOffset = decl.source?.start?.offset;
  const endOffset = decl.source?.end?.offset;
  if (typeof startOffset !== "number" || typeof endOffset !== "number") {
    return undefined;
  }

  const slice = source.slice(startOffset, endOffset);
  // Mask comments inside the declaration slice with equal-length spaces so
  // `/* !important */` is never stripped instead of the trailing `!important`.
  const maskedSlice = slice.replace(/\/\*[\s\S]*?\*\//g, (match) => " ".repeat(match.length));
  const matches = [...maskedSlice.matchAll(/\s*!\s*important\b/gi)];
  const lastMatch = matches[matches.length - 1];
  if (!lastMatch) {
    return undefined;
  }

  const absStart = startOffset + lastMatch.index;
  const absEnd = absStart + lastMatch[0].length;
  const declLine = decl.source?.start?.line ?? lineStarts.length;
  if (isLineIgnored(ignoredByLine, declLine, "giwa/no-important")) {
    return undefined;
  }
  return { start: absStart, end: absEnd, text: "" };
}

export function lintCssSource(
  source: string,
  filePath: string,
  options?: LintOptions,
): LintDiagnostic[] {
  const activeRules = new Set<GiwaRuleId>(
    options?.ruleIds ?? [
      "giwa/no-raw-spacing",
      "giwa/no-raw-color",
      "giwa/no-important",
      "giwa/no-transition-all",
      "giwa/no-ease-in",
    ],
  );

  const root = postcss.parse(source, { from: filePath });
  const lineStarts = computeLineStarts(source);
  const commentTokens: ParsedCommentToken[] = [];
  root.walkComments((comment) => {
    const endOffset = comment.source?.end?.offset;
    if (typeof endOffset === "number") {
      commentTokens.push({ body: comment.text, endOffset });
    }
  });
  const ignoredByLine = extractIgnoreDirectives(commentTokens, lineStarts);
  const diagnostics: LintDiagnostic[] = [];

  root.walkDecls((decl) => {
    const startLoc = decl.source?.start;
    const endLoc = decl.source?.end;
    if (!startLoc) return;

    const line = startLoc.line;
    const column = startLoc.column;
    const endLine = endLoc?.line ?? line;
    const endColumn = endLoc?.column ?? column;

    if (decl.important && activeRules.has("giwa/no-important")) {
      if (!isLineIgnored(ignoredByLine, line, "giwa/no-important")) {
        diagnostics.push({
          ruleId: "giwa/no-important",
          filePath,
          line,
          column,
          endLine,
          endColumn,
          message: `Remove !important from "${decl.prop}" and organize overrides inside @layer app or @layer giwa.`,
          fix: findImportantEdit(source, decl, lineStarts, ignoredByLine),
        });
      }
    }

    if (decl.prop.startsWith("--")) {
      return;
    }

    const maskedValue = maskCssVarReferences(decl.value);

    if (
      activeRules.has("giwa/no-transition-all") &&
      TRANSITION_PROP_RE.test(decl.prop) &&
      !isLineIgnored(ignoredByLine, line, "giwa/no-transition-all") &&
      TRANSITION_ALL_RE.test(maskedValue)
    ) {
      diagnostics.push({
        ruleId: "giwa/no-transition-all",
        filePath,
        line,
        column,
        endLine,
        endColumn,
        message: `Replace "all" in "${decl.prop}" with explicit animatable properties (for example, "opacity, transform" or "background-color, border-color") to avoid layout thrashing.`,
      });
    }

    if (
      activeRules.has("giwa/no-ease-in") &&
      TIMING_PROP_RE.test(decl.prop) &&
      !isLineIgnored(ignoredByLine, line, "giwa/no-ease-in")
    ) {
      for (const entry of findEaseInMatches(source, decl)) {
        diagnostics.push({
          ruleId: "giwa/no-ease-in",
          filePath,
          line,
          column,
          endLine,
          endColumn,
          message: `Replace sluggish "${entry.literal}" on "${decl.prop}" with var(--giwa-motion-easing-exit) (or var(--giwa-motion-easing-enter)) so UI motion starts immediately.`,
          fix: entry.fix,
        });
      }
    }

    if (
      activeRules.has("giwa/no-raw-spacing") &&
      !isLineIgnored(ignoredByLine, line, "giwa/no-raw-spacing")
    ) {
      for (const match of maskedValue.matchAll(SPACING_UNIT_RE)) {
        const rawUnit = match[1];
        if (!rawUnit) continue;
        const numeric = Number.parseFloat(rawUnit);
        if (numeric === 0) continue;
        if (
          HAIRLINE_PROP_RE.test(decl.prop) &&
          rawUnit.toLowerCase().endsWith("px") &&
          Math.abs(numeric) <= 1
        ) {
          continue;
        }
        diagnostics.push({
          ruleId: "giwa/no-raw-spacing",
          filePath,
          line,
          column,
          endLine,
          endColumn,
          message: `Replace raw CSS unit "${rawUnit}" on "${decl.prop}" with a Giwa layout token (var(--giwa-layout-*)) or Todae space/font token (var(--todae-space-*)).`,
        });
      }
    }

    if (
      activeRules.has("giwa/no-raw-color") &&
      !isLineIgnored(ignoredByLine, line, "giwa/no-raw-color")
    ) {
      const colorMatches: { index: number; literal: string }[] = [];
      for (const match of maskedValue.matchAll(HEX_COLOR_RE)) {
        colorMatches.push({ index: match.index, literal: match[0] });
      }
      for (const match of maskedValue.matchAll(FUNC_COLOR_RE)) {
        colorMatches.push({ index: match.index, literal: match[0] });
      }
      colorMatches.sort((a, b) => a.index - b.index);
      for (const entry of colorMatches) {
        diagnostics.push({
          ruleId: "giwa/no-raw-color",
          filePath,
          line,
          column,
          endLine,
          endColumn,
          message: `Replace raw color literal "${entry.literal}" on "${decl.prop}" with a semantic Todae color token (var(--todae-color-*)).`,
        });
      }
    }
  });

  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column);
  return diagnostics;
}

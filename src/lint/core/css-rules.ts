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
const CSS_COMMENT_RE = /\/\*[\s\S]*?\*\//g;
const CSS_URL_RE = /\burl\s*\([^)]*\)/gi;
const CSS_VAR_WHOLE_RE = /\bvar\s*\(\s*--[a-zA-Z0-9_-]+\s*\)/g;
const CSS_VAR_PREFIX_RE = /\bvar\s*\(\s*--[a-zA-Z0-9_-]+/g;
const SPACING_UNIT_RE = /(?<![\w.-])(-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem))\b/gi;
const HEX_COLOR_RE = /(?<![\w-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const FUNC_COLOR_RE =
  /(?<![\w-])(?:(?:rgba?|hsla?|oklch|oklab|lch|lab|hwb)\s*\([^)]*\)|color\s*\(\s*(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?)\b[^)]*\))/gi;

interface DeclContext {
  readonly source: string;
  readonly filePath: string;
  readonly decl: postcss.Declaration;
  readonly maskedValue: string;
  readonly line: number;
  readonly column: number;
  readonly endLine: number;
  readonly endColumn: number;
  readonly activeRules: ReadonlySet<GiwaRuleId>;
  readonly ignoredByLine: ReadonlyMap<number, ReadonlySet<GiwaRuleId>>;
}

function maskCssVarReferences(value: string): string {
  return value
    .replace(CSS_URL_RE, "url()")
    .replace(CSS_VAR_WHOLE_RE, "__GIWA_VAR__")
    .replace(CSS_VAR_PREFIX_RE, "var(");
}

function maskPreservingLength(slice: string): string {
  const toSpaces = (match: string): string => " ".repeat(match.length);
  return slice
    .replace(CSS_COMMENT_RE, toSpaces)
    .replace(CSS_VAR_WHOLE_RE, toSpaces)
    .replace(CSS_VAR_PREFIX_RE, toSpaces);
}

function isRuleEnabled(ctx: DeclContext, ruleId: GiwaRuleId): boolean {
  return ctx.activeRules.has(ruleId) && !isLineIgnored(ctx.ignoredByLine, ctx.line, ruleId);
}

function pushDiagnostic(
  diagnostics: LintDiagnostic[],
  ctx: DeclContext,
  ruleId: GiwaRuleId,
  message: string,
  fix?: TextEdit,
): void {
  diagnostics.push({
    ruleId,
    filePath: ctx.filePath,
    line: ctx.line,
    column: ctx.column,
    endLine: ctx.endLine,
    endColumn: ctx.endColumn,
    message,
    fix,
  });
}

function findEaseInMatches(
  source: string,
  decl: postcss.Declaration,
  maskedValue: string,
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
  const maskedSlice = slice.replace(CSS_COMMENT_RE, (match) => " ".repeat(match.length));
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

function checkMotionRules(ctx: DeclContext, diagnostics: LintDiagnostic[]): void {
  if (
    isRuleEnabled(ctx, "giwa/no-transition-all") &&
    TRANSITION_PROP_RE.test(ctx.decl.prop) &&
    TRANSITION_ALL_RE.test(ctx.maskedValue)
  ) {
    pushDiagnostic(
      diagnostics,
      ctx,
      "giwa/no-transition-all",
      `Replace "all" in "${ctx.decl.prop}" with explicit animatable properties (for example, "opacity, transform" or "background-color, border-color") to avoid layout thrashing.`,
    );
  }

  if (isRuleEnabled(ctx, "giwa/no-ease-in") && TIMING_PROP_RE.test(ctx.decl.prop)) {
    for (const entry of findEaseInMatches(ctx.source, ctx.decl, ctx.maskedValue)) {
      pushDiagnostic(
        diagnostics,
        ctx,
        "giwa/no-ease-in",
        `Replace sluggish "${entry.literal}" on "${ctx.decl.prop}" with var(--giwa-motion-easing-exit) (or var(--giwa-motion-easing-enter)) so UI motion starts immediately.`,
        entry.fix,
      );
    }
  }
}

function checkRawSpacing(ctx: DeclContext, diagnostics: LintDiagnostic[]): void {
  if (!isRuleEnabled(ctx, "giwa/no-raw-spacing")) return;
  for (const match of ctx.maskedValue.matchAll(SPACING_UNIT_RE)) {
    const rawUnit = match[1];
    if (!rawUnit) continue;
    const numeric = Number.parseFloat(rawUnit);
    if (numeric === 0) continue;
    if (
      HAIRLINE_PROP_RE.test(ctx.decl.prop) &&
      rawUnit.toLowerCase().endsWith("px") &&
      Math.abs(numeric) <= 1
    ) {
      continue;
    }
    pushDiagnostic(
      diagnostics,
      ctx,
      "giwa/no-raw-spacing",
      `Replace raw CSS unit "${rawUnit}" on "${ctx.decl.prop}" with a Giwa layout token (var(--giwa-layout-*)) or Todae space/font token (var(--todae-space-*)).`,
    );
  }
}

function checkRawColor(ctx: DeclContext, diagnostics: LintDiagnostic[]): void {
  if (!isRuleEnabled(ctx, "giwa/no-raw-color")) return;
  const colorMatches: { index: number; literal: string }[] = [];
  for (const match of ctx.maskedValue.matchAll(HEX_COLOR_RE)) {
    colorMatches.push({ index: match.index, literal: match[0] });
  }
  for (const match of ctx.maskedValue.matchAll(FUNC_COLOR_RE)) {
    colorMatches.push({ index: match.index, literal: match[0] });
  }
  colorMatches.sort((a, b) => a.index - b.index);
  for (const entry of colorMatches) {
    pushDiagnostic(
      diagnostics,
      ctx,
      "giwa/no-raw-color",
      `Replace raw color literal "${entry.literal}" on "${ctx.decl.prop}" with a semantic Todae color token (var(--todae-color-*)).`,
    );
  }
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

    const ctx: DeclContext = {
      source,
      filePath,
      decl,
      maskedValue: maskCssVarReferences(decl.value),
      line: startLoc.line,
      column: startLoc.column,
      endLine: endLoc?.line ?? startLoc.line,
      endColumn: endLoc?.column ?? startLoc.column,
      activeRules,
      ignoredByLine,
    };

    if (decl.important && isRuleEnabled(ctx, "giwa/no-important")) {
      pushDiagnostic(
        diagnostics,
        ctx,
        "giwa/no-important",
        `Remove !important from "${decl.prop}" and organize overrides inside @layer app or @layer giwa.`,
        findImportantEdit(source, decl, lineStarts, ignoredByLine),
      );
    }

    if (decl.prop.startsWith("--")) {
      return;
    }

    checkMotionRules(ctx, diagnostics);
    checkRawSpacing(ctx, diagnostics);
    checkRawColor(ctx, diagnostics);
  });

  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column);
  return diagnostics;
}

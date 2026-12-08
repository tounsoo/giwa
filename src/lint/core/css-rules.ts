import postcss from "postcss";
import {
  computeLineStarts,
  isLineIgnored,
  offsetToLineColumn,
  parseIgnoreComments,
} from "./ignore";
import type { GiwaRuleId, LintDiagnostic, LintOptions, TextEdit } from "./types";

const HAIRLINE_PROP_RE = /^(?:border|outline|column-rule)/i;
const SPACING_UNIT_RE = /(?<![\w.-])(-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem))\b/gi;
const HEX_COLOR_RE = /(?<![\w-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const FUNC_COLOR_RE =
  /(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lch|lab|hwb|color-mix|color)\s*\([^)]*\)/gi;

function maskCssVarReferences(value: string): string {
  // Blank out `--token-name` identifier inside `var(...)` without masking raw fallback literals,
  // and blank out `url(...)` arguments to avoid false positives on `#id` fragments.
  return value
    .replace(/\burl\s*\([^)]*\)/gi, "url()")
    .replace(/\bvar\s*\(\s*--[a-zA-Z0-9_-]+/g, "var(");
}

export function lintCssSource(
  source: string,
  filePath: string,
  options?: LintOptions,
): LintDiagnostic[] {
  const activeRules = new Set<GiwaRuleId>(
    options?.ruleIds ?? ["giwa/no-raw-spacing", "giwa/no-raw-color", "giwa/no-important"],
  );

  let root: postcss.Root;
  try {
    root = postcss.parse(source, { from: filePath });
  } catch {
    return [];
  }

  const lineStarts = computeLineStarts(source);
  const ignoredByLine = parseIgnoreComments(source, lineStarts);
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
        let fix: TextEdit | undefined;
        const startOffset = startLoc.offset;
        const endOffset = endLoc?.offset;
        if (typeof startOffset === "number" && typeof endOffset === "number") {
          const slice = source.slice(startOffset, endOffset);
          const match = /\s*!important\b/i.exec(slice);
          if (match) {
            const absStart = startOffset + match.index;
            const absEnd = absStart + match[0].length;
            const lc = offsetToLineColumn(lineStarts, absStart);
            if (!isLineIgnored(ignoredByLine, lc.line, "giwa/no-important")) {
              fix = { start: absStart, end: absEnd, text: "" };
            }
          }
        }
        diagnostics.push({
          ruleId: "giwa/no-important",
          filePath,
          line,
          column,
          endLine,
          endColumn,
          message: `Remove !important from "${decl.prop}" and organize overrides inside @layer app or @layer giwa.`,
          fix,
        });
      }
    }

    // Custom property declarations define tokens themselves (`--my-token: 16px` is excluded from raw CSS checks unless authored externally).
    if (decl.prop.startsWith("--")) {
      return;
    }

    const maskedValue = maskCssVarReferences(decl.value);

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
          message: `Replace raw CSS unit "${rawUnit}" on "${decl.prop}" with a Giwa layout token (var(--todae-giwa-layout-*)) or Todae space/font token (var(--todae-space-*)).`,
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

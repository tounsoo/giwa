import { GIWA_RULE_MAP, isGiwaRuleId } from "./registry";
import type { GiwaRuleId } from "./types";

export interface LineColumn {
  readonly line: number;
  readonly column: number;
}

export function computeLineStarts(source: string): readonly number[] {
  const starts: number[] = [0];
  for (let i = 0; i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) {
      starts.push(i + 1);
    }
  }
  return starts;
}

export function offsetToLineColumn(lineStarts: readonly number[], offset: number): LineColumn {
  const clamped = Math.max(0, offset);
  let low = 0;
  let high = lineStarts.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const start = lineStarts[mid] ?? 0;
    if (start <= clamped) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  const lineIndex = Math.max(0, high);
  const lineStart = lineStarts[lineIndex] ?? 0;
  return {
    line: lineIndex + 1,
    column: clamped - lineStart + 1,
  };
}

interface ScannedComment {
  readonly body: string;
  readonly endOffset: number;
}

function scanComments(source: string): ScannedComment[] {
  const comments: ScannedComment[] = [];
  const len = source.length;
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;

  while (i < len) {
    const ch = source[i] ?? "";
    const next = source[i + 1] ?? "";

    if (inSingle || inDouble || inTemplate) {
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
      else if (inTemplate && ch === "`") inTemplate = false;
      i += 1;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      i += 1;
      continue;
    }
    if (ch === "`") {
      inTemplate = true;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "/") {
      const start = i + 2;
      let end = start;
      while (end < len && source[end] !== "\n") {
        end += 1;
      }
      comments.push({ body: source.slice(start, end), endOffset: end });
      i = end + 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      const start = i + 2;
      const closeIndex = source.indexOf("*/", start);
      const end = closeIndex === -1 ? len : closeIndex;
      comments.push({ body: source.slice(start, end), endOffset: end });
      i = closeIndex === -1 ? len : closeIndex + 2;
      continue;
    }

    i += 1;
  }

  return comments;
}

function normalizeRuleToken(token: string): GiwaRuleId | null {
  const trimmed = token.trim();
  if (isGiwaRuleId(trimmed)) {
    return trimmed;
  }
  const prefixed = `giwa/${trimmed}`;
  if (isGiwaRuleId(prefixed) && GIWA_RULE_MAP.has(prefixed)) {
    return prefixed;
  }
  return null;
}

const IGNORE_PATTERN = /giwa-ignore-next-line\s+([^:\n]+?)\s*:\s*([^\n]+)$/;

export function parseIgnoreComments(
  source: string,
  lineStarts: readonly number[] = computeLineStarts(source),
): ReadonlyMap<number, ReadonlySet<GiwaRuleId>> {
  const map = new Map<number, Set<GiwaRuleId>>();

  for (const comment of scanComments(source)) {
    const commentLine = offsetToLineColumn(lineStarts, comment.endOffset).line;
    const lines = comment.body.split(/\r?\n/);
    for (const rawLine of lines) {
      const cleaned = rawLine.replace(/^\s*\*\s?/, "").trim();
      const match = IGNORE_PATTERN.exec(cleaned);
      if (!match) continue;

      const rawRules = match[1] ?? "";
      const reason = (match[2] ?? "").trim();
      if (reason.length === 0) continue;

      const ruleTokens = rawRules.split(/[,\s]+/).filter((part) => part.length > 0);
      const targetLine = commentLine + 1;
      for (const token of ruleTokens) {
        const normalized = normalizeRuleToken(token);
        if (!normalized) continue;
        let set = map.get(targetLine);
        if (!set) {
          set = new Set<GiwaRuleId>();
          map.set(targetLine, set);
        }
        set.add(normalized);
      }
    }
  }

  return map;
}

export function isLineIgnored(
  ignoredByLine: ReadonlyMap<number, ReadonlySet<GiwaRuleId>>,
  line: number,
  ruleId: GiwaRuleId,
): boolean {
  const rules = ignoredByLine.get(line);
  return rules !== undefined && rules.has(ruleId);
}

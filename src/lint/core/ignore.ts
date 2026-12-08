import { isGiwaRuleId } from "./registry";
import type { GiwaRuleId } from "./types";

export interface LineColumn {
  readonly line: number;
  readonly column: number;
}

export interface ParsedCommentToken {
  readonly body: string;
  readonly endOffset: number;
}

export function computeLineStarts(source: string): readonly number[] {
  const starts: number[] = [0];
  for (let i = 0; i < source.length; i += 1) {
    const code = source.charCodeAt(i);
    if (code === 13) {
      // Handle CRLF as one line break, standalone CR as a line break.
      if (source.charCodeAt(i + 1) === 10) {
        i += 1;
      }
      starts.push(i + 1);
    } else if (code === 10 || code === 0x2028 || code === 0x2029) {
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

function normalizeRuleToken(token: string): GiwaRuleId | null {
  const trimmed = token.trim();
  if (isGiwaRuleId(trimmed)) {
    return trimmed;
  }
  const prefixed = `giwa/${trimmed}`;
  if (isGiwaRuleId(prefixed)) {
    return prefixed;
  }
  return null;
}

const IGNORE_PATTERN = /giwa-ignore-next-line\s+([^:\n]+?)\s*:\s*([^\n]+)$/;

export function extractIgnoreDirectives(
  comments: readonly ParsedCommentToken[],
  lineStarts: readonly number[],
): ReadonlyMap<number, ReadonlySet<GiwaRuleId>> {
  const map = new Map<number, Set<GiwaRuleId>>();

  for (const comment of comments) {
    const commentLine = offsetToLineColumn(lineStarts, comment.endOffset).line;
    const lines = comment.body.split(/\r?\n|\r|\u2028|\u2029/);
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

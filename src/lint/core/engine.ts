import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { lintCssSource } from "./css-rules";
import { lintTsSource } from "./ts-rules";
import type { ApplyFixesResult, LintDiagnostic, LintOptions, TextEdit } from "./types";

const TS_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs"]);
const CSS_EXTENSIONS = new Set([".css"]);
const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "coverage", "tokens"]);

export function lintText(
  source: string,
  filePath: string,
  options?: LintOptions,
): LintDiagnostic[] {
  const ext = extname(filePath).toLowerCase();
  if (CSS_EXTENSIONS.has(ext)) {
    return lintCssSource(source, filePath, options);
  }
  if (TS_EXTENSIONS.has(ext)) {
    return lintTsSource(source, filePath, options);
  }
  return [];
}

export function applyFixes(
  source: string,
  diagnostics: readonly LintDiagnostic[],
): ApplyFixesResult {
  const edits: TextEdit[] = [];
  for (const diag of diagnostics) {
    if (diag.fix) {
      edits.push(diag.fix);
    }
  }
  if (edits.length === 0) {
    return { output: source, appliedCount: 0 };
  }

  edits.sort((a, b) => a.start - b.start || a.end - b.end);

  const nonOverlapping: TextEdit[] = [];
  let lastEnd = -1;
  for (const edit of edits) {
    if (edit.start >= lastEnd) {
      nonOverlapping.push(edit);
      lastEnd = edit.end;
    }
  }

  let output = source;
  for (let i = nonOverlapping.length - 1; i >= 0; i -= 1) {
    const edit = nonOverlapping[i];
    if (!edit) continue;
    output = `${output.slice(0, edit.start)}${edit.text}${output.slice(edit.end)}`;
  }

  return {
    output,
    appliedCount: nonOverlapping.length,
  };
}

function collectTargetFiles(targets: readonly string[]): string[] {
  const files: string[] = [];

  const visit = (entryPath: string, isExplicit: boolean): void => {
    const abs = resolve(entryPath);
    let stat;
    try {
      stat = statSync(abs);
    } catch {
      return;
    }

    if (stat.isDirectory()) {
      const dirName = abs.split("/").pop() ?? "";
      if (!isExplicit && SKIP_DIRS.has(dirName)) {
        return;
      }
      const children = readdirSync(abs).sort();
      for (const child of children) {
        if (child === "tokens" && isExplicit) {
          // Only descend into non-generated directories unless explicitly named.
          const childPath = join(abs, child);
          const generatedPath = join(childPath, "generated");
          try {
            if (statSync(generatedPath).isDirectory()) continue;
          } catch {
            // ok
          }
        }
        visit(join(abs, child), false);
      }
      return;
    }

    if (stat.isFile()) {
      const ext = extname(abs).toLowerCase();
      if (TS_EXTENSIONS.has(ext) || CSS_EXTENSIONS.has(ext)) {
        files.push(abs);
      }
    }
  };

  for (const target of targets) {
    visit(target, true);
  }
  return files;
}

export function collectLintFiles(targets: readonly string[]): string[] {
  return collectTargetFiles(targets);
}

export function lintFiles(targets: readonly string[], options?: LintOptions): LintDiagnostic[] {
  const files = collectTargetFiles(targets);
  const all: LintDiagnostic[] = [];
  for (const filePath of files) {
    const content = readFileSync(filePath, "utf8");
    all.push(...lintText(content, filePath, options));
  }
  return all;
}

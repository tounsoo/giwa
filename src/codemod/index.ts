import { readFileSync, writeFileSync } from "node:fs";
import { collectLintFiles } from "../lint/core/engine";
import {
  CODEMOD_TRANSFORMS,
  transformAlertDialogToConfirmDialog,
  transformFieldLabelToFormField,
  transformIconButtonToGiwa,
  transformLayoutAliasesToGiwaTokens,
  type CodemodTransformId,
  type CodemodTransformMeta,
} from "./transforms";

export {
  CODEMOD_TRANSFORMS,
  transformAlertDialogToConfirmDialog,
  transformFieldLabelToFormField,
  transformIconButtonToGiwa,
  transformLayoutAliasesToGiwaTokens,
  type CodemodTransformId,
  type CodemodTransformMeta,
};

export type CodemodSelection = CodemodTransformId | "all";

export interface CodemodResult {
  readonly filePath: string;
  readonly changed: boolean;
  readonly appliedTransforms: readonly CodemodTransformId[];
  readonly output: string;
}

export interface CodemodRunSummary {
  readonly filesScanned: number;
  readonly filesChanged: number;
  readonly results: readonly CodemodResult[];
}

export function isCodemodTransformId(value: string): value is CodemodTransformId {
  return CODEMOD_TRANSFORMS.some((entry) => entry.id === value);
}

function applySingleTransform(
  transformId: CodemodTransformId,
  source: string,
  filePath: string,
): string {
  switch (transformId) {
    case "field-label-to-form-field":
      return transformFieldLabelToFormField(source, filePath);
    case "alert-dialog-to-confirm-dialog":
      return transformAlertDialogToConfirmDialog(source, filePath);
    case "icon-button-to-giwa":
      return transformIconButtonToGiwa(source, filePath);
    case "layout-aliases-to-giwa-tokens":
      return transformLayoutAliasesToGiwaTokens(source, filePath);
  }
}

export function runCodemod(
  source: string,
  filePath: string,
  selection: CodemodSelection = "all",
): CodemodResult {
  const transforms: readonly CodemodTransformId[] =
    selection === "all" ? CODEMOD_TRANSFORMS.map((entry) => entry.id) : [selection];

  let current = source;
  const applied: CodemodTransformId[] = [];
  for (const transformId of transforms) {
    const next = applySingleTransform(transformId, current, filePath);
    if (next !== current) {
      current = next;
      applied.push(transformId);
    }
  }

  return {
    filePath,
    changed: current !== source,
    appliedTransforms: applied,
    output: current,
  };
}

export function runCodemodOnFiles(
  targets: readonly string[],
  options?: {
    readonly transform?: CodemodSelection;
    readonly write?: boolean;
  },
): CodemodRunSummary {
  const selection = options?.transform ?? "all";
  const write = options?.write ?? false;
  const files = collectLintFiles(targets);
  const results: CodemodResult[] = [];
  let filesChanged = 0;

  for (const filePath of files) {
    const original = readFileSync(filePath, "utf8");
    const result = runCodemod(original, filePath, selection);
    if (result.changed) {
      filesChanged += 1;
      if (write) {
        writeFileSync(filePath, result.output, "utf8");
      }
    }
    results.push(result);
  }

  return {
    filesScanned: files.length,
    filesChanged,
    results,
  };
}

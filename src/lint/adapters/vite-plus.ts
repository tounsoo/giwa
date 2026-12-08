import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { GiwaRuleId } from "../core/types";
import { OXLINT_CAPABILITIES } from "./capabilities";

const here = dirname(fileURLToPath(import.meta.url));
const packedPlugin = resolve(here, "./oxlint.mjs");
const fallbackDistPlugin = resolve(here, "../../../dist/lint/oxlint.mjs");

export const giwaLintPluginPath: string = existsSync(packedPlugin)
  ? packedPlugin
  : fallbackDistPlugin;

const supportedRuleEntries: Partial<Record<GiwaRuleId, "error">> = {};
for (const ruleId of OXLINT_CAPABILITIES.supportedRules) {
  supportedRuleEntries[ruleId] = "error";
}

export const giwaLint: {
  readonly jsPlugins: readonly string[];
  readonly rules: Readonly<Partial<Record<GiwaRuleId, "error">>>;
} = {
  jsPlugins: [giwaLintPluginPath],
  rules: supportedRuleEntries,
};

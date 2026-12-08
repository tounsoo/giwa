import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OXLINT_CAPABILITIES } from "./capabilities";
import type { GiwaRuleId } from "../core/types";

const here = dirname(fileURLToPath(import.meta.url));

export const giwaLintPluginPath: string = resolve(here, "./oxlint.mjs");

export const giwaLintRules: Readonly<Record<GiwaRuleId, "error">> = {
  "giwa/no-raw-todae-primitive": "error",
  "giwa/confirm-dialog-tone": "error",
  "giwa/icon-button-label": "error",
  "giwa/single-primary-action": "error",
  "giwa/no-deprecated-api": "error",
  "giwa/no-raw-spacing": "error",
  "giwa/no-raw-color": "error",
  "giwa/no-important": "error",
};

const supportedRuleEntries: Readonly<Record<string, "error">> = Object.fromEntries(
  OXLINT_CAPABILITIES.supportedRules.map((ruleId) => [ruleId, "error" as const]),
);

export const giwaLint: {
  readonly jsPlugins: readonly string[];
  readonly rules: Readonly<Record<string, "error">>;
} = {
  jsPlugins: [giwaLintPluginPath],
  rules: supportedRuleEntries,
};

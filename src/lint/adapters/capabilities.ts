import { GIWA_RULES } from "../core/registry";
import type { AdapterCapabilities, GiwaRuleId, GiwaRuleMeta } from "../core/types";

const TS_RULES: readonly GiwaRuleMeta[] = GIWA_RULES.filter((rule) => rule.target === "ts");
const CSS_RULES: readonly GiwaRuleMeta[] = GIWA_RULES.filter((rule) => rule.target === "css");

export const OXLINT_CAPABILITIES: AdapterCapabilities = {
  adapter: "oxlint",
  supportedRules: TS_RULES.map((rule) => rule.id),
  unsupportedRules: CSS_RULES.map((rule) => ({
    ruleId: rule.id,
    reason: "Oxlint lints JS/TS only; run giwa lint for CSS rules.",
  })),
};

export const ESLINT_CAPABILITIES: AdapterCapabilities = {
  adapter: "eslint",
  supportedRules: TS_RULES.map((rule) => rule.id),
  unsupportedRules: CSS_RULES.map((rule) => ({
    ruleId: rule.id,
    reason: "ESLint lints JS/TS only; run giwa lint for CSS rules.",
  })),
};

const BIOME_SUPPORTED_SET = new Set<GiwaRuleId>([
  "giwa/no-raw-todae-primitive",
  "giwa/confirm-dialog-tone",
  "giwa/icon-button-label",
  "giwa/no-deprecated-api",
  "giwa/no-important",
]);

const BIOME_UNSUPPORTED_REASONS: Partial<Record<GiwaRuleId, string>> = {
  "giwa/single-primary-action":
    "Biome GritQL plugins cannot perform stateful per-form commit-action counting; run giwa lint.",
  "giwa/no-raw-spacing":
    "Biome GritQL plugins cannot perform CSS var() fallback & hairline property masking; run giwa lint.",
  "giwa/no-raw-color":
    "Biome GritQL plugins cannot perform CSS var() and url() masking; run giwa lint.",
  "giwa/no-transition-all":
    "Biome GritQL plugins cannot parse CSS transition shorthand lists cleanly; run giwa lint.",
  "giwa/no-ease-in":
    "Biome GritQL plugins cannot parse CSS timing-function values with var() masking; run giwa lint.",
};

export const BIOME_CAPABILITIES: AdapterCapabilities = {
  adapter: "biome",
  supportedRules: GIWA_RULES.filter((rule) => BIOME_SUPPORTED_SET.has(rule.id)).map(
    (rule) => rule.id,
  ),
  unsupportedRules: GIWA_RULES.filter((rule) => !BIOME_SUPPORTED_SET.has(rule.id)).map((rule) => ({
    ruleId: rule.id,
    reason:
      BIOME_UNSUPPORTED_REASONS[rule.id] ?? "Unsupported by Biome GritQL adapter; run giwa lint.",
  })),
};

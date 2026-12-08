import { GIWA_RULES } from "../core/registry";
import type { AdapterCapabilities, GiwaRuleMeta } from "../core/types";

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

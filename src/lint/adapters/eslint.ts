import type { ESLint, Linter, Rule } from "eslint";
import { GIWA_PACKAGE_NAME, GIWA_VERSION } from "../../version";
import { GIWA_RULES } from "../core/registry";
import { lintTsSource } from "../core/ts-rules";
import type { GiwaRuleId, GiwaRuleMeta } from "../core/types";
import { ESLINT_CAPABILITIES } from "./capabilities";

export { ESLINT_CAPABILITIES };

const TS_RULES: readonly GiwaRuleMeta[] = GIWA_RULES.filter((rule) => rule.target === "ts");

function createEslintRule(meta: GiwaRuleMeta): Rule.RuleModule {
  const fullId: GiwaRuleId = meta.id;
  return {
    meta: {
      type: "problem",
      docs: {
        description: `${meta.summary} Fix: ${meta.fixHint}`,
      },
      fixable: meta.fixable ? "code" : undefined,
      schema: [],
    },
    create(context) {
      return {
        Program() {
          const sourceText = context.sourceCode.text;
          const filePath = context.filename;
          const diagnostics = lintTsSource(sourceText, filePath, { ruleIds: [fullId] });
          for (const diag of diagnostics) {
            const edit = diag.fix;
            context.report({
              message: diag.message,
              loc: {
                start: { line: diag.line, column: Math.max(0, diag.column - 1) },
                end: { line: diag.endLine, column: Math.max(0, diag.endColumn - 1) },
              },
              fix: edit
                ? (fixer) => fixer.replaceTextRange([edit.start, edit.end], edit.text)
                : undefined,
            });
          }
        },
      };
    },
  };
}

const ruleEntries: Record<string, Rule.RuleModule> = {};
const recommendedRules: Record<string, Linter.RuleEntry> = {};

for (const meta of TS_RULES) {
  const shortName = meta.id.replace("giwa/", "");
  ruleEntries[shortName] = createEslintRule(meta);
  recommendedRules[meta.id] = "error";
}

export const giwaEslintPlugin: ESLint.Plugin = {
  meta: {
    name: GIWA_PACKAGE_NAME,
    version: GIWA_VERSION,
  },
  rules: ruleEntries,
};

export const giwaEslintRecommended: Linter.Config = {
  name: "giwa/recommended",
  files: ["**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"],
  plugins: {
    giwa: giwaEslintPlugin,
  },
  rules: recommendedRules,
};

export default giwaEslintPlugin;

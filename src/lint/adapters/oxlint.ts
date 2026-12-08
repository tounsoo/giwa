import { definePlugin, defineRule } from "vite-plus/lint/plugins";
import type { Rule } from "vite-plus/lint/plugins";
import { lintTsSource } from "../core/ts-rules";
import { GIWA_RULES } from "../core/registry";
import type { GiwaRuleId, GiwaRuleMeta } from "../core/types";
import { OXLINT_CAPABILITIES } from "./capabilities";

export { OXLINT_CAPABILITIES };

const TS_RULES: readonly GiwaRuleMeta[] = GIWA_RULES.filter((rule) => rule.target === "ts");

function createOxlintRule(meta: GiwaRuleMeta): Rule {
  const fullId: GiwaRuleId = meta.id;
  return defineRule({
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
  });
}

const ruleEntries: Record<string, Rule> = {};
for (const meta of TS_RULES) {
  const shortName = meta.id.replace("giwa/", "");
  ruleEntries[shortName] = createOxlintRule(meta);
}

const giwaOxlintPlugin = definePlugin({
  meta: {
    name: "giwa",
  },
  rules: ruleEntries,
});

export default giwaOxlintPlugin;

export type GiwaRuleId =
  | "giwa/no-raw-todae-primitive"
  | "giwa/confirm-dialog-tone"
  | "giwa/icon-button-label"
  | "giwa/single-primary-action"
  | "giwa/no-deprecated-api"
  | "giwa/no-raw-spacing"
  | "giwa/no-raw-color"
  | "giwa/no-important"
  | "giwa/no-transition-all"
  | "giwa/no-ease-in";

export type RuleTarget = "ts" | "css";

export type LintAdapterName = "oxlint" | "eslint" | "biome";

export interface TextEdit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

export interface LintDiagnostic {
  readonly ruleId: GiwaRuleId;
  readonly filePath: string;
  readonly line: number;
  readonly column: number;
  readonly endLine: number;
  readonly endColumn: number;
  readonly message: string;
  readonly fix?: TextEdit;
}

export interface GiwaRuleMeta {
  readonly id: GiwaRuleId;
  readonly target: RuleTarget;
  readonly fixable: boolean;
  readonly summary: string;
  readonly fixHint: string;
  readonly docsPath: string;
}

export interface UnsupportedRuleEntry {
  readonly ruleId: GiwaRuleId;
  readonly reason: string;
}

export interface AdapterCapabilities {
  readonly adapter: LintAdapterName;
  readonly supportedRules: readonly GiwaRuleId[];
  readonly unsupportedRules: readonly UnsupportedRuleEntry[];
}

export interface LintOptions {
  readonly ruleIds?: readonly GiwaRuleId[];
}

export interface ApplyFixesResult {
  readonly output: string;
  readonly appliedCount: number;
}

import type { GiwaRuleId, GiwaRuleMeta } from "./types";

export const GIWA_RULES: readonly GiwaRuleMeta[] = [
  {
    id: "giwa/no-raw-todae-primitive",
    target: "ts",
    fixable: false,
    summary: "Disallow raw @tounsoo/todae primitive compositions where a Giwa component exists.",
    fixHint:
      "Replace raw Dialog.Root[role=alertdialog], Field.Group+Label.Root, icon-only Button.Root, or EmptyState.Root with ConfirmDialog, FormField, IconButton, or EmptyState.",
    docsPath: "AGENTS.md#4-rule-table-rules-and-enforcers",
  },
  {
    id: "giwa/confirm-dialog-tone",
    target: "ts",
    fixable: true,
    summary: 'Require confirmTone="critical" on ConfirmDialog when the action is destructive.',
    fixHint: 'Set confirmTone="critical" on destructive ConfirmDialog instances.',
    docsPath: "docs/components/ConfirmDialog.md",
  },
  {
    id: "giwa/icon-button-label",
    target: "ts",
    fixable: false,
    summary: "Require a non-empty aria-label and icon prop (no text children) on IconButton.",
    fixHint: 'Add aria-label="..." and pass the glyph via the icon prop.',
    docsPath: "docs/components/IconButton.md",
  },
  {
    id: "giwa/single-primary-action",
    target: "ts",
    fixable: false,
    summary: "Allow at most one primary commit action per form container.",
    fixHint: 'Downgrade secondary actions to variant="secondary" or use <FormActions>.',
    docsPath: "docs/components/FormActions.md",
  },
  {
    id: "giwa/no-deprecated-api",
    target: "ts",
    fixable: true,
    summary: "Disallow deprecated Giwa component props and direct consumers to replacements.",
    fixHint:
      "Rename Text.variant -> textRole, ConfirmDialog.tone -> confirmTone, EmptyState.actions -> action.",
    docsPath: "docs/spec.md",
  },
  {
    id: "giwa/no-raw-spacing",
    target: "css",
    fixable: false,
    summary:
      "Disallow raw px or rem spacing values in CSS outside hairline borders and media queries.",
    fixHint:
      "Use var(--giwa-layout-*) or var(--todae-space-*) tokens instead of raw px/rem values.",
    docsPath: "CODING_STANDARDS.md",
  },
  {
    id: "giwa/no-raw-color",
    target: "css",
    fixable: false,
    summary: "Disallow raw hex or functional color literals in CSS declarations.",
    fixHint: "Use semantic var(--todae-color-*) tokens instead of raw color literals.",
    docsPath: "CODING_STANDARDS.md",
  },
  {
    id: "giwa/no-important",
    target: "css",
    fixable: true,
    summary: "Disallow !important in CSS so cascade layers stay predictable.",
    fixHint: "Remove !important and place overrides inside @layer app or @layer giwa.",
    docsPath: "CODING_STANDARDS.md",
  },
  {
    id: "giwa/no-transition-all",
    target: "css",
    fixable: false,
    summary:
      "Disallow transition: all and transition-property: all in CSS to avoid layout thrashing.",
    fixHint:
      "List explicit animatable properties such as opacity, transform, background-color, or border-color.",
    docsPath: "DESIGN.md",
  },
  {
    id: "giwa/no-ease-in",
    target: "css",
    fixable: true,
    summary: "Disallow sluggish ease-in curves on UI transitions and animations.",
    fixHint:
      "Replace ease-in with var(--giwa-motion-easing-exit) or var(--giwa-motion-easing-enter).",
    docsPath: "DESIGN.md",
  },
];

export const GIWA_RULE_MAP: ReadonlyMap<GiwaRuleId, GiwaRuleMeta> = new Map(
  GIWA_RULES.map((rule) => [rule.id, rule]),
);

export function isGiwaRuleId(value: string): value is GiwaRuleId {
  for (const rule of GIWA_RULES) {
    if (rule.id === value) {
      return true;
    }
  }
  return false;
}

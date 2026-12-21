import type { GiwaRuleMeta } from "../lint/core/types";

export interface ComponentPropSpec {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly defaultValue?: string;
  readonly description: string;
}

export interface ComponentSlotSpec {
  readonly name: string;
  readonly description: string;
}

export interface ComponentSpec {
  readonly name: string;
  readonly importPath: string;
  readonly category:
    | "provider"
    | "typography"
    | "form"
    | "overlay"
    | "navigation"
    | "layout"
    | "data"
    | "action"
    | "feedback";
  readonly summary: string;
  readonly docsPath: string;
  readonly todaePrimitives: readonly string[];
  readonly props: readonly ComponentPropSpec[];
  readonly defaults: Readonly<Record<string, string>>;
  readonly slots: readonly ComponentSlotSpec[];
  readonly a11y: readonly string[];
  readonly bilingualStrings: readonly string[];
  readonly do: readonly string[];
  readonly dont: readonly string[];
  readonly example: string;
}

export interface PatternSummary {
  readonly id: string;
  readonly tier: "v0" | "v1";
  readonly title: Readonly<{ readonly en: string; readonly ko: string }>;
  readonly summary: string;
  readonly anatomy: readonly string[];
  readonly components: readonly string[];
  readonly rules: readonly string[];
  readonly docsPath: Readonly<{ readonly en: string; readonly ko: string }>;
  readonly skillPath: string;
  readonly examplePath: string;
}

export interface ManifestTokensSummary {
  readonly catalogPath: string;
  readonly cssSubpath: string;
  readonly stylesSubpath: string;
  readonly layoutRoles: readonly string[];
  readonly motionRoles: readonly string[];
  readonly radiusRoles: readonly string[];
  readonly shadowRoles: readonly string[];
  readonly surfaceRoles: readonly string[];
  readonly typeRoles: readonly string[];
  readonly totalTokens: number;
}

export interface ReexportedPrimitiveSpec {
  readonly name: string;
  readonly importPath: string;
  readonly todaeExport: string;
  readonly summary: string;
  readonly parts: readonly string[];
}

export interface GiwaManifest {
  readonly schemaVersion: 1;
  readonly packageName: string;
  readonly version: string;
  readonly todaeVersion: string;
  readonly exports: Readonly<Record<string, unknown>>;
  readonly components: readonly ComponentSpec[];
  readonly reexportedPrimitives: readonly ReexportedPrimitiveSpec[];
  readonly patterns: readonly PatternSummary[];
  readonly rules: readonly GiwaRuleMeta[];
  readonly tokens: ManifestTokensSummary;
}

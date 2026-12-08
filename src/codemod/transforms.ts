import { extname } from "node:path";
import { parseSync } from "oxc-parser";
import postcss from "postcss";
import { isRecord } from "../utils/isRecord";

export type CodemodTransformId =
  | "field-label-to-form-field"
  | "alert-dialog-to-confirm-dialog"
  | "icon-button-to-giwa"
  | "layout-aliases-to-giwa-tokens";

export interface CodemodTransformMeta {
  readonly id: CodemodTransformId;
  readonly summary: string;
  readonly target: "ts" | "css" | "both";
}

export const CODEMOD_TRANSFORMS: readonly CodemodTransformMeta[] = [
  {
    id: "field-label-to-form-field",
    summary:
      "Rewrites raw <Field.Group> + <Label.Root> + <Field.Root> and legacy <FieldLabel> blocks into <FormField>.",
    target: "ts",
  },
  {
    id: "alert-dialog-to-confirm-dialog",
    summary:
      'Rewrites raw <Dialog.Root role="alertdialog"> blocks with title/description into <ConfirmDialog>.',
    target: "ts",
  },
  {
    id: "icon-button-to-giwa",
    summary: "Rewrites icon-only <Button.Root><Button.Icon> blocks into <IconButton icon={...} />.",
    target: "ts",
  },
  {
    id: "layout-aliases-to-giwa-tokens",
    summary:
      "Rewrites local --layout-*, --space-layout-*, --app-layout-*, and legacy --todae-giwa-layout-* CSS custom properties into --giwa-layout-* tokens.",
    target: "both",
  },
];

type AstRecord = Record<string, unknown>;

interface SourceEdit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

const DESTRUCTIVE_RE =
  /\b(?:delete|remove|destroy|revoke|archive|purge|erase|reset|permanently)\b|삭제|제거|영구|해지|폐기|초기화/i;

const LAYOUT_ALIAS_RE =
  /(?<![a-zA-Z0-9_-])--(?:(?:space|app|todae-giwa)-)?layout-(tight|inline|group|kicker|card|section|page)(?![a-zA-Z0-9_-])/g;

function detectTsLang(filePath: string): "ts" | "tsx" | "js" | "jsx" | null {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".tsx") return "tsx";
  if (ext === ".jsx") return "jsx";
  if (ext === ".ts" || ext === ".mts" || ext === ".cts") return "ts";
  if (ext === ".js" || ext === ".mjs" || ext === ".cjs") return "js";
  return null;
}

function isCssFile(filePath: string): boolean {
  return extname(filePath).toLowerCase() === ".css";
}

function getString(node: AstRecord, key: string): string | null {
  const value = node[key];
  return typeof value === "string" ? value : null;
}

function getNumber(node: AstRecord, key: string): number | null {
  const value = node[key];
  return typeof value === "number" ? value : null;
}

function getSpan(node: unknown): { start: number; end: number } | null {
  if (!isRecord(node)) return null;
  const start = getNumber(node, "start");
  const end = getNumber(node, "end");
  if (start === null || end === null) return null;
  return { start, end };
}

function applySourceEdits(source: string, edits: readonly SourceEdit[]): string {
  if (edits.length === 0) return source;
  const sorted = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
  let output = source;
  let lastAppliedStart = output.length + 1;
  for (const edit of sorted) {
    if (edit.end > lastAppliedStart) continue;
    output = `${output.slice(0, edit.start)}${edit.text}${output.slice(edit.end)}`;
    lastAppliedStart = edit.start;
  }
  return output;
}

function walkAst(node: unknown, visit: (entry: AstRecord) => boolean | void): void {
  if (Array.isArray(node)) {
    for (const item of node) walkAst(item, visit);
    return;
  }
  if (!isRecord(node)) return;
  if (typeof node["type"] === "string") {
    const desc = visit(node);
    if (desc === false) return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "start" || key === "end" || key === "loc" || key === "type") continue;
    if (value && typeof value === "object") {
      walkAst(value, visit);
    }
  }
}

function getJsxTagParts(nameNode: unknown): string[] {
  if (!isRecord(nameNode)) return [];
  const type = getString(nameNode, "type");
  if (type === "JSXIdentifier") {
    const name = getString(nameNode, "name");
    return name ? [name] : [];
  }
  if (type === "JSXMemberExpression") {
    return [...getJsxTagParts(nameNode["object"]), ...getJsxTagParts(nameNode["property"])];
  }
  return [];
}

function getJsxElementTagName(elementNode: AstRecord): string {
  const opening = elementNode["openingElement"];
  if (!isRecord(opening)) return "";
  return getJsxTagParts(opening["name"]).join(".");
}

function getJsxAttributesList(opening: AstRecord): AstRecord[] {
  const attrs = opening["attributes"];
  if (!Array.isArray(attrs)) return [];
  return attrs.filter(isRecord);
}

function getJsxAttributeValueString(attr: AstRecord): string | null {
  const value = attr["value"];
  if (!isRecord(value)) return null;
  const valueType = getString(value, "type");
  if (valueType === "Literal" || valueType === "StringLiteral") {
    return typeof value["value"] === "string" ? value["value"] : null;
  }
  if (valueType === "JSXExpressionContainer") {
    const expr = value["expression"];
    if (!isRecord(expr)) return null;
    const exprType = getString(expr, "type");
    if (exprType === "Literal" || exprType === "StringLiteral") {
      return typeof expr["value"] === "string" ? expr["value"] : null;
    }
    if (exprType === "TemplateLiteral") {
      const expressions = expr["expressions"];
      const quasis = expr["quasis"];
      if (
        Array.isArray(expressions) &&
        expressions.length === 0 &&
        Array.isArray(quasis) &&
        isRecord(quasis[0]) &&
        isRecord(quasis[0]["value"])
      ) {
        return getString(quasis[0]["value"], "cooked");
      }
    }
  }
  return null;
}

function sliceAttributesExcluding(
  opening: AstRecord,
  source: string,
  excludeNames: ReadonlySet<string>,
): string[] {
  const slices: string[] = [];
  for (const attr of getJsxAttributesList(opening)) {
    const attrType = getString(attr, "type");
    if (attrType === "JSXAttribute") {
      const nameNode = attr["name"];
      const attrName = isRecord(nameNode) ? getString(nameNode, "name") : null;
      if (attrName && excludeNames.has(attrName)) continue;
    }
    const span = getSpan(attr);
    if (span) {
      slices.push(source.slice(span.start, span.end));
    }
  }
  return slices;
}

function findAttributeValueSlice(
  opening: AstRecord,
  attrName: string,
  source: string,
): string | null {
  for (const attr of getJsxAttributesList(opening)) {
    if (getString(attr, "type") !== "JSXAttribute") continue;
    const nameNode = attr["name"];
    if (isRecord(nameNode) && getString(nameNode, "name") === attrName) {
      const span = getSpan(attr);
      if (span) return source.slice(span.start, span.end);
    }
  }
  return null;
}

function isEmptyOrCommentJsxChild(child: unknown): boolean {
  if (!isRecord(child)) return true;
  const type = getString(child, "type");
  if (type === "JSXText") {
    return (getString(child, "value") ?? "").trim().length === 0;
  }
  if (type === "JSXExpressionContainer") {
    const expr = child["expression"];
    return isRecord(expr) && getString(expr, "type") === "JSXEmptyExpression";
  }
  return false;
}

function getSignificantJsxChildren(elementNode: AstRecord): AstRecord[] {
  const rawChildren = elementNode["children"];
  if (!Array.isArray(rawChildren)) return [];
  return rawChildren.filter((c): c is AstRecord => isRecord(c) && !isEmptyOrCommentJsxChild(c));
}

function escapeDoubleQuotedAttr(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replaceAll("\r", "\\r")
    .replaceAll("\n", "\\n");
}

function formatChildrenAsPropValue(children: readonly AstRecord[], source: string): string {
  const meaningful = children.filter((c) => !isEmptyOrCommentJsxChild(c));
  if (meaningful.length === 0) return '""';

  if (meaningful.length === 1) {
    const only = meaningful[0];
    if (only) {
      const type = getString(only, "type");
      if (type === "JSXText") {
        const normalized = (getString(only, "value") ?? "").replace(/\s+/g, " ").trim();
        return `"${escapeDoubleQuotedAttr(normalized)}"`;
      }
      if (type === "JSXExpressionContainer") {
        const span = getSpan(only);
        if (span) return source.slice(span.start, span.end);
      }
      if (type === "JSXElement" || type === "JSXFragment") {
        const span = getSpan(only);
        if (span) return `{${source.slice(span.start, span.end)}}`;
      }
    }
  }

  const firstSpan = getSpan(meaningful[0]);
  const lastSpan = getSpan(meaningful[meaningful.length - 1]);
  if (firstSpan && lastSpan) {
    return `{<>${source.slice(firstSpan.start, lastSpan.end)}</>}`;
  }
  return '""';
}

function collectPlainTextFromChildren(children: readonly AstRecord[], source: string): string {
  return children
    .filter((c) => !isEmptyOrCommentJsxChild(c))
    .map((c) => {
      const span = getSpan(c);
      return span ? source.slice(span.start, span.end) : "";
    })
    .join(" ")
    .trim();
}

function ensureGiwaImportEdit(
  source: string,
  program: AstRecord,
  specifier: string,
): SourceEdit | null {
  const body = program["body"];
  if (!Array.isArray(body)) return null;

  let lastImportDecl: AstRecord | null = null;
  let lastDirective: AstRecord | null = null;

  for (const stmt of body) {
    if (!isRecord(stmt)) continue;
    const type = getString(stmt, "type");
    if (type === "ImportDeclaration") {
      lastImportDecl = stmt;
      if (stmt["importKind"] === "type") continue;
      const pkgNode = stmt["source"];
      const pkgValue = isRecord(pkgNode) ? getString(pkgNode, "value") : null;
      if (pkgValue === "@tounsoo/giwa") {
        const specs = Array.isArray(stmt["specifiers"]) ? stmt["specifiers"] : [];
        const hasNamed = specs.some((spec) => {
          if (!isRecord(spec) || spec["importKind"] === "type") return false;
          if (getString(spec, "type") === "ImportSpecifier") {
            const local = spec["local"];
            const locName = isRecord(local) ? getString(local, "name") : null;
            return locName === specifier;
          }
          return false;
        });
        if (hasNamed) return null;

        const span = getSpan(stmt);
        const namedSpecs = specs.filter(
          (s): s is AstRecord => isRecord(s) && getString(s, "type") === "ImportSpecifier",
        );
        const lastSpec = namedSpecs[namedSpecs.length - 1];
        const lastSpecSpan = getSpan(lastSpec);
        if (lastSpecSpan && span) {
          const stmtText = source.slice(span.start, span.end);
          const insertText = stmtText.includes("\n") ? `,\n  ${specifier}` : `, ${specifier}`;
          return {
            start: lastSpecSpan.end,
            end: lastSpecSpan.end,
            text: insertText,
          };
        }
      }
    } else if (!lastImportDecl && type === "ExpressionStatement") {
      if (typeof stmt["directive"] === "string") {
        lastDirective = stmt;
      }
    }
  }

  const anchorSpan = getSpan(lastImportDecl) ?? getSpan(lastDirective);
  if (anchorSpan) {
    return {
      start: anchorSpan.end,
      end: anchorSpan.end,
      text: `\nimport { ${specifier} } from "@tounsoo/giwa";`,
    };
  }

  return {
    start: 0,
    end: 0,
    text: `import { ${specifier} } from "@tounsoo/giwa";\n`,
  };
}

export function transformFieldLabelToFormField(source: string, filePath: string): string {
  const lang = detectTsLang(filePath);
  if (!lang) return source;

  const parsed = parseSync(filePath, source, { lang });
  if (!isRecord(parsed.program)) return source;

  const edits: SourceEdit[] = [];

  walkAst(parsed.program, (node) => {
    if (getString(node, "type") !== "JSXElement") return;
    const tag = getJsxElementTagName(node);
    const opening = isRecord(node["openingElement"]) ? node["openingElement"] : null;
    const span = getSpan(node);
    if (!opening || !span) return;

    if (tag === "Field.Group") {
      const children = getSignificantJsxChildren(node);
      const labelEl = children.find(
        (c) => getString(c, "type") === "JSXElement" && getJsxElementTagName(c) === "Label.Root",
      );
      const fieldRoots = children.filter(
        (c) => getString(c, "type") === "JSXElement" && getJsxElementTagName(c) === "Field.Root",
      );
      if (!labelEl || fieldRoots.length !== 1) return;

      const fieldRoot = fieldRoots[0];
      if (!fieldRoot) return;
      const descEls = children.filter(
        (c) =>
          getString(c, "type") === "JSXElement" && getJsxElementTagName(c) === "Description.Root",
      );
      const errEls = children.filter(
        (c) =>
          getString(c, "type") === "JSXElement" && getJsxElementTagName(c) === "ErrorMessage.Root",
      );
      if (descEls.length > 1 || errEls.length > 1) return;

      const handled = new Set<AstRecord>([labelEl, fieldRoot, ...descEls, ...errEls]);
      if (children.some((c) => !handled.has(c))) {
        return;
      }

      const fieldOpening = isRecord(fieldRoot["openingElement"])
        ? fieldRoot["openingElement"]
        : null;
      if (!fieldOpening) return;

      const labelChildren = getSignificantJsxChildren(labelEl);
      const labelAttrVal = formatChildrenAsPropValue(labelChildren, source);

      const groupAttrs = sliceAttributesExcluding(opening, source, new Set(["children"]));
      const rootAttrs = sliceAttributesExcluding(fieldOpening, source, new Set(["children"]));
      const extraProps: string[] = [`label=${labelAttrVal}`];

      const descEl = descEls[0];
      if (descEl) {
        const descProp = formatChildrenAsPropValue(getSignificantJsxChildren(descEl), source);
        extraProps.push(`description=${descProp}`);
      }
      const errEl = errEls[0];
      if (errEl) {
        const errProp = formatChildrenAsPropValue(getSignificantJsxChildren(errEl), source);
        extraProps.push(`error=${errProp}`);
      }

      const combinedAttrs = [...extraProps, ...groupAttrs, ...rootAttrs];

      const innerChildren = getSignificantJsxChildren(fieldRoot);
      const innerStart = getSpan(innerChildren[0])?.start;
      const innerEnd = getSpan(innerChildren[innerChildren.length - 1])?.end;
      const innerSource =
        innerStart !== undefined && innerEnd !== undefined
          ? source.slice(innerStart, innerEnd)
          : "";

      edits.push({
        start: span.start,
        end: span.end,
        text: `<FormField ${combinedAttrs.join(" ")}>\n  ${innerSource}\n</FormField>`,
      });
      return false;
    }

    if (tag === "FieldLabel") {
      const attrs = sliceAttributesExcluding(opening, source, new Set());
      const children = getSignificantJsxChildren(node);
      const firstChildSpan = getSpan(children[0]);
      const lastChildSpan = getSpan(children[children.length - 1]);
      const innerSource =
        firstChildSpan && lastChildSpan
          ? source.slice(firstChildSpan.start, lastChildSpan.end)
          : "";
      const attrSuffix = attrs.length > 0 ? ` ${attrs.join(" ")}` : "";
      edits.push({
        start: span.start,
        end: span.end,
        text: `<FormField${attrSuffix}>\n  ${innerSource}\n</FormField>`,
      });
      return false;
    }
  });

  if (edits.length === 0) return source;
  const importEdit = ensureGiwaImportEdit(source, parsed.program, "FormField");
  if (importEdit) edits.push(importEdit);
  return applySourceEdits(source, edits);
}

export function transformAlertDialogToConfirmDialog(source: string, filePath: string): string {
  const lang = detectTsLang(filePath);
  if (!lang) return source;

  const parsed = parseSync(filePath, source, { lang });
  if (!isRecord(parsed.program)) return source;

  const edits: SourceEdit[] = [];

  walkAst(parsed.program, (node) => {
    if (getString(node, "type") !== "JSXElement") return;
    if (getJsxElementTagName(node) !== "Dialog.Root") return;

    const opening = isRecord(node["openingElement"]) ? node["openingElement"] : null;
    const span = getSpan(node);
    if (!opening || !span) return;

    const roleAttr = getJsxAttributesList(opening).find(
      (attr) => isRecord(attr["name"]) && getString(attr["name"], "name") === "role",
    );
    if (!roleAttr || getJsxAttributeValueString(roleAttr) !== "alertdialog") {
      return;
    }

    let titleEl: AstRecord | null = null;
    let descEl: AstRecord | null = null;
    let footerOnClickSlice: string | null = null;

    walkAst(node["children"], (child) => {
      if (getString(child, "type") !== "JSXElement") return;
      const childTag = getJsxElementTagName(child);
      if (childTag === "Dialog.Title" && !titleEl) {
        titleEl = child;
      } else if (childTag === "Dialog.Description" && !descEl) {
        descEl = child;
      } else if (childTag === "Button.Root" && !footerOnClickSlice) {
        const btnOpening = isRecord(child["openingElement"]) ? child["openingElement"] : null;
        if (btnOpening) {
          const onClickSlice = findAttributeValueSlice(btnOpening, "onClick", source);
          if (onClickSlice) {
            footerOnClickSlice = onClickSlice.replace(/^onClick\s*=/, "onConfirm=");
          }
        }
      }
    });

    if (!titleEl || !descEl) return;

    const titleChildren = getSignificantJsxChildren(titleEl);
    const descChildren = getSignificantJsxChildren(descEl);
    const titleProp = formatChildrenAsPropValue(titleChildren, source);
    const descProp = formatChildrenAsPropValue(descChildren, source);

    const preservedAttrs = sliceAttributesExcluding(opening, source, new Set(["role"]));
    const hasConfirmTone = preservedAttrs.some((a) => /^confirmTone\s*=/.test(a));
    const hasOnConfirm = preservedAttrs.some((a) => /^onConfirm\s*=/.test(a));

    const titlePlain = collectPlainTextFromChildren(titleChildren, source);
    const confirmLabelAttr = findAttributeValueSlice(opening, "confirmLabel", source) ?? "";
    const isDestructive = DESTRUCTIVE_RE.test(`${titlePlain} ${confirmLabelAttr}`);

    const propsOut = [...preservedAttrs, `title=${titleProp}`, `description=${descProp}`];
    if (!hasConfirmTone && isDestructive) {
      propsOut.push('confirmTone="critical"');
    }
    if (!hasOnConfirm) {
      propsOut.push(footerOnClickSlice ?? "onConfirm={() => {}}");
    }

    edits.push({
      start: span.start,
      end: span.end,
      text: `<ConfirmDialog\n  ${propsOut.join("\n  ")}\n/>`,
    });
    return false;
  });

  if (edits.length === 0) return source;
  const importEdit = ensureGiwaImportEdit(source, parsed.program, "ConfirmDialog");
  if (importEdit) edits.push(importEdit);
  return applySourceEdits(source, edits);
}

export function transformIconButtonToGiwa(source: string, filePath: string): string {
  const lang = detectTsLang(filePath);
  if (!lang) return source;

  const parsed = parseSync(filePath, source, { lang });
  if (!isRecord(parsed.program)) return source;

  const edits: SourceEdit[] = [];

  walkAst(parsed.program, (node) => {
    if (getString(node, "type") !== "JSXElement") return;
    if (getJsxElementTagName(node) !== "Button.Root") return;

    const opening = isRecord(node["openingElement"]) ? node["openingElement"] : null;
    const span = getSpan(node);
    if (!opening || !span) return;

    const children = getSignificantJsxChildren(node);
    if (children.length !== 1) return;
    const onlyChild = children[0];
    if (!onlyChild || getString(onlyChild, "type") !== "JSXElement") return;
    if (getJsxElementTagName(onlyChild) !== "Button.Icon") return;

    const iconChildren = getSignificantJsxChildren(onlyChild);
    const iconPropVal = formatChildrenAsPropValue(iconChildren, source);
    const preservedAttrs = sliceAttributesExcluding(opening, source, new Set(["icon"]));
    const propsJoined = [...preservedAttrs, `icon=${iconPropVal}`].join(" ");

    edits.push({
      start: span.start,
      end: span.end,
      text: `<IconButton ${propsJoined} />`,
    });
    return false;
  });

  if (edits.length === 0) return source;
  const importEdit = ensureGiwaImportEdit(source, parsed.program, "IconButton");
  if (importEdit) edits.push(importEdit);
  return applySourceEdits(source, edits);
}

export function transformLayoutAliasesToGiwaTokens(source: string, filePath: string): string {
  if (isCssFile(filePath)) {
    const root = postcss.parse(source, { from: filePath });
    const edits: SourceEdit[] = [];

    root.walkDecls((decl) => {
      const start = decl.source?.start?.offset;
      const end = decl.source?.end?.offset;
      if (typeof start !== "number" || typeof end !== "number") return;
      const declSlice = source.slice(start, end);
      const colonIndex = declSlice.indexOf(":");
      if (colonIndex === -1) return;
      const prefix = declSlice.slice(0, colonIndex + 1);
      const valuePart = declSlice.slice(colonIndex + 1);
      const replacedValue = valuePart
        .split(/(\/\*[\s\S]*?\*\/)/g)
        .map((segment) =>
          segment.startsWith("/*") ? segment : segment.replace(LAYOUT_ALIAS_RE, "--giwa-layout-$1"),
        )
        .join("");
      if (replacedValue !== valuePart) {
        edits.push({
          start,
          end,
          text: `${prefix}${replacedValue}`,
        });
      }
    });

    return applySourceEdits(source, edits);
  }

  const lang = detectTsLang(filePath);
  if (!lang) return source;

  const parsed = parseSync(filePath, source, { lang });
  if (!isRecord(parsed.program)) return source;

  const edits: SourceEdit[] = [];
  walkAst(parsed.program, (node) => {
    const type = getString(node, "type");
    if (type === "Literal" || type === "StringLiteral" || type === "TemplateElement") {
      const span = getSpan(node);
      if (!span) return;
      const originalSlice = source.slice(span.start, span.end);
      const nextSlice = originalSlice.replace(LAYOUT_ALIAS_RE, "--giwa-layout-$1");
      if (nextSlice !== originalSlice) {
        edits.push({ start: span.start, end: span.end, text: nextSlice });
      }
    }
  });

  return applySourceEdits(source, edits);
}

import { extname } from "node:path";
import { parseSync } from "oxc-parser";
import { isRecord } from "../../utils/isRecord";
import {
  computeLineStarts,
  extractIgnoreDirectives,
  isLineIgnored,
  offsetToLineColumn,
  type ParsedCommentToken,
} from "./ignore";
import type { GiwaRuleId, LintDiagnostic, LintOptions, TextEdit } from "./types";

type AstRecord = Record<string, unknown>;

interface ImportBinding {
  readonly pkg: "todae" | "giwa";
  readonly exported: string;
  readonly isNamespace: boolean;
}

type LangKind = "ts" | "tsx" | "js" | "jsx";

function detectLang(filePath: string): LangKind {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".tsx") return "tsx";
  if (ext === ".jsx") return "jsx";
  if (ext === ".js" || ext === ".mjs" || ext === ".cjs") return "js";
  return "ts";
}

function getStringProp(node: AstRecord, key: string): string | null {
  const val = node[key];
  return typeof val === "string" ? val : null;
}

function getNumberProp(node: AstRecord, key: string): number | null {
  const val = node[key];
  return typeof val === "number" ? val : null;
}

function getSpan(node: AstRecord): { start: number; end: number } | null {
  const start = getNumberProp(node, "start");
  const end = getNumberProp(node, "end");
  if (start === null || end === null) return null;
  return { start, end };
}

function collectChildNodes(node: AstRecord): AstRecord[] {
  const children: AstRecord[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (key === "start" || key === "end" || key === "loc" || key === "type") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isRecord(item) && typeof item["type"] === "string") {
          children.push(item);
        }
      }
    } else if (isRecord(value) && typeof value["type"] === "string") {
      children.push(value);
    }
  }
  return children;
}

function collectImports(program: AstRecord): Map<string, ImportBinding> {
  const bindings = new Map<string, ImportBinding>();
  const body = program["body"];
  if (!Array.isArray(body)) return bindings;

  for (const stmt of body) {
    if (!isRecord(stmt) || stmt["type"] !== "ImportDeclaration") continue;
    if (stmt["importKind"] === "type") continue;
    const sourceNode = stmt["source"];
    if (!isRecord(sourceNode) || typeof sourceNode["value"] !== "string") continue;

    const pkgName = sourceNode["value"];
    const pkg: "todae" | "giwa" | null =
      pkgName === "@tounsoo/todae"
        ? "todae"
        : pkgName === "@tounsoo/giwa" || pkgName.startsWith("@tounsoo/giwa/")
          ? "giwa"
          : null;
    if (!pkg) continue;

    const specifiers = stmt["specifiers"];
    if (!Array.isArray(specifiers)) continue;

    for (const spec of specifiers) {
      if (!isRecord(spec) || spec["importKind"] === "type") continue;
      const specType = getStringProp(spec, "type");
      const local = spec["local"];
      const localName = isRecord(local) ? getStringProp(local, "name") : null;
      if (!localName) continue;

      if (specType === "ImportNamespaceSpecifier") {
        bindings.set(localName, { pkg, exported: "*", isNamespace: true });
      } else if (specType === "ImportSpecifier") {
        const imported = spec["imported"];
        let exportedName: string | null = null;
        if (isRecord(imported)) {
          exportedName = getStringProp(imported, "name") ?? getStringProp(imported, "value");
        }
        if (exportedName) {
          bindings.set(localName, { pkg, exported: exportedName, isNamespace: false });
        }
      }
    }
  }

  return bindings;
}

function getJsxNameParts(nameNode: unknown): string[] {
  if (!isRecord(nameNode)) return [];
  const type = getStringProp(nameNode, "type");
  if (type === "JSXIdentifier") {
    const name = getStringProp(nameNode, "name");
    return name ? [name] : [];
  }
  if (type === "JSXMemberExpression") {
    return [...getJsxNameParts(nameNode["object"]), ...getJsxNameParts(nameNode["property"])];
  }
  return [];
}

interface ResolvedComponent {
  readonly pkg: "todae" | "giwa" | "intrinsic";
  readonly name: string;
}

function resolveOpeningComponent(
  opening: AstRecord,
  imports: ReadonlyMap<string, ImportBinding>,
): ResolvedComponent | null {
  const parts = getJsxNameParts(opening["name"]);
  if (parts.length === 0) return null;
  const head = parts[0];
  if (!head) return null;

  if (parts.length === 1 && head[0] !== undefined && head[0] === head[0].toLowerCase()) {
    return { pkg: "intrinsic", name: head };
  }

  const binding = imports.get(head);
  if (!binding) return null;

  if (binding.isNamespace) {
    const rest = parts.slice(1).join(".");
    if (!rest) return null;
    return { pkg: binding.pkg, name: rest };
  }

  const rest = parts.slice(1);
  const fullName = [binding.exported, ...rest].join(".");
  return { pkg: binding.pkg, name: fullName };
}

function getJsxAttributes(opening: AstRecord): AstRecord[] {
  const attrs = opening["attributes"];
  if (!Array.isArray(attrs)) return [];
  return attrs.filter(
    (attr): attr is AstRecord => isRecord(attr) && getStringProp(attr, "type") === "JSXAttribute",
  );
}

function findJsxAttribute(opening: AstRecord, attrName: string): AstRecord | null {
  for (const attr of getJsxAttributes(opening)) {
    const nameNode = attr["name"];
    if (isRecord(nameNode) && getStringProp(nameNode, "name") === attrName) {
      return attr;
    }
  }
  return null;
}

function extractStaticString(valueNode: unknown): { known: boolean; value: string | null } {
  if (valueNode === null || valueNode === undefined) {
    return { known: false, value: null };
  }
  if (!isRecord(valueNode)) {
    return { known: false, value: null };
  }
  const type = getStringProp(valueNode, "type");
  if (type === "Literal") {
    const val = valueNode["value"];
    return typeof val === "string" ? { known: true, value: val } : { known: false, value: null };
  }
  if (type === "JSXExpressionContainer") {
    const expr = valueNode["expression"];
    if (isRecord(expr)) {
      if (getStringProp(expr, "type") === "Literal" && typeof expr["value"] === "string") {
        return { known: true, value: expr["value"] };
      }
      if (
        getStringProp(expr, "type") === "TemplateLiteral" &&
        Array.isArray(expr["expressions"]) &&
        expr["expressions"].length === 0 &&
        Array.isArray(expr["quasis"]) &&
        expr["quasis"].length === 1 &&
        isRecord(expr["quasis"][0]) &&
        isRecord(expr["quasis"][0]["value"]) &&
        typeof expr["quasis"][0]["value"]["cooked"] === "string"
      ) {
        return { known: true, value: expr["quasis"][0]["value"]["cooked"] };
      }
    }
    return { known: false, value: null };
  }
  return { known: false, value: null };
}

function hasVisibleJsxChildren(element: AstRecord): boolean {
  const children = element["children"];
  if (!Array.isArray(children)) return false;
  for (const child of children) {
    if (!isRecord(child)) continue;
    const type = getStringProp(child, "type");
    if (type === "JSXText") {
      const text = getStringProp(child, "value");
      if (text !== null && text.trim().length > 0) return true;
    } else if (type === "JSXElement" || type === "JSXFragment" || type === "JSXSpreadChild") {
      return true;
    } else if (type === "JSXExpressionContainer") {
      const expr = child["expression"];
      if (!isRecord(expr) || getStringProp(expr, "type") !== "JSXEmptyExpression") {
        return true;
      }
    }
  }
  return false;
}

function hasDirectTodaeDescendant(
  element: AstRecord,
  imports: ReadonlyMap<string, ImportBinding>,
  targetName: string,
  stopBoundaryName?: string,
): boolean {
  const children = element["children"];
  if (!Array.isArray(children)) return false;

  const visit = (nodes: readonly unknown[]): boolean => {
    for (const item of nodes) {
      if (!isRecord(item)) continue;
      if (getStringProp(item, "type") === "JSXElement") {
        const opening = item["openingElement"];
        if (isRecord(opening)) {
          const resolved = resolveOpeningComponent(opening, imports);
          if (resolved?.pkg === "todae" || resolved?.pkg === "giwa") {
            if (resolved.name === targetName) return true;
            if (stopBoundaryName && resolved.name === stopBoundaryName) continue;
          }
        }
        const nestedChildren = item["children"];
        if (Array.isArray(nestedChildren) && visit(nestedChildren)) return true;
      } else if (getStringProp(item, "type") === "JSXFragment") {
        const nestedChildren = item["children"];
        if (Array.isArray(nestedChildren) && visit(nestedChildren)) return true;
      } else {
        for (const sub of collectChildNodes(item)) {
          if (visit([sub])) return true;
        }
      }
    }
    return false;
  };

  return visit(children);
}

function isIconOnlyButtonRoot(
  element: AstRecord,
  imports: ReadonlyMap<string, ImportBinding>,
): boolean {
  const children = element["children"];
  if (!Array.isArray(children)) return false;

  let sawButtonIcon = false;
  let sawOtherVisible = false;

  for (const child of children) {
    if (!isRecord(child)) continue;
    const type = getStringProp(child, "type");
    if (type === "JSXText") {
      const val = getStringProp(child, "value");
      if (val !== null && val.trim().length > 0) {
        sawOtherVisible = true;
      }
    } else if (type === "JSXElement") {
      const opening = child["openingElement"];
      const resolved = isRecord(opening) ? resolveOpeningComponent(opening, imports) : null;
      if (
        (resolved?.pkg === "todae" || resolved?.pkg === "giwa") &&
        resolved.name === "Button.Icon"
      ) {
        sawButtonIcon = true;
      } else {
        sawOtherVisible = true;
      }
    } else if (type === "JSXExpressionContainer") {
      const expr = child["expression"];
      if (!isRecord(expr) || getStringProp(expr, "type") !== "JSXEmptyExpression") {
        sawOtherVisible = true;
      }
    } else if (type === "JSXFragment" || type === "JSXSpreadChild") {
      sawOtherVisible = true;
    }
  }

  return sawButtonIcon && !sawOtherVisible;
}

const DESTRUCTIVE_EN_RE =
  /\b(delete|remove|destroy|revoke|purge|erase|reset|archive|permanently)\b/i;
const DESTRUCTIVE_KO_RE = /(삭제|제거|영구|폐기|초기화|해지)/;

function isDestructiveCopy(text: string): boolean {
  return DESTRUCTIVE_EN_RE.test(text) || DESTRUCTIVE_KO_RE.test(text);
}

function isPrimaryCommitButton(opening: AstRecord, resolved: ResolvedComponent): boolean {
  const isTodaeButtonRoot =
    (resolved.pkg === "todae" || resolved.pkg === "giwa") && resolved.name === "Button.Root";
  const isGiwaButton = resolved.pkg === "giwa" && resolved.name === "Button";

  if (isTodaeButtonRoot || isGiwaButton) {
    const variantAttr = findJsxAttribute(opening, "variant");
    const variantVal = variantAttr
      ? extractStaticString(variantAttr["value"])
      : { known: false, value: null };
    if (variantVal.known && variantVal.value === "primary") {
      return true;
    }
    const typeAttr = findJsxAttribute(opening, "type");
    const typeVal = typeAttr
      ? extractStaticString(typeAttr["value"])
      : { known: false, value: null };
    if (typeVal.known && typeVal.value === "submit") {
      return !variantVal.known || variantVal.value === "primary";
    }
    return false;
  }

  if (resolved.pkg === "intrinsic" && resolved.name === "button") {
    const typeAttr = findJsxAttribute(opening, "type");
    const typeVal = typeAttr
      ? extractStaticString(typeAttr["value"])
      : { known: false, value: null };
    return typeVal.known && typeVal.value === "submit";
  }

  return false;
}

function collectPrimaryButtonsInForm(
  formElement: AstRecord,
  imports: ReadonlyMap<string, ImportBinding>,
): AstRecord[] {
  const found: AstRecord[] = [];

  const visit = (node: AstRecord, isRoot: boolean): void => {
    if (getStringProp(node, "type") === "JSXElement") {
      const opening = node["openingElement"];
      if (isRecord(opening)) {
        const resolved = resolveOpeningComponent(opening, imports);
        if (resolved) {
          const isFormBoundary =
            (resolved.pkg === "intrinsic" && resolved.name === "form") ||
            ((resolved.pkg === "todae" || resolved.pkg === "giwa") &&
              resolved.name === "Form.Root") ||
            (resolved.pkg === "giwa" && resolved.name === "Form");
          if (!isRoot && isFormBoundary) {
            return;
          }
          if (isPrimaryCommitButton(opening, resolved)) {
            found.push(opening);
          }
        }
      }
    }

    for (const child of collectChildNodes(node)) {
      visit(child, false);
    }
  };

  visit(formElement, true);
  return found;
}

const DEPRECATED_PROP_MAP: Record<string, Record<string, string>> = {
  Text: { variant: "textRole" },
  ConfirmDialog: { tone: "confirmTone" },
  EmptyState: { actions: "action" },
};

export function lintTsSource(
  source: string,
  filePath: string,
  options?: LintOptions,
): LintDiagnostic[] {
  const activeRules = new Set<GiwaRuleId>(
    options?.ruleIds ?? [
      "giwa/no-raw-todae-primitive",
      "giwa/confirm-dialog-tone",
      "giwa/icon-button-label",
      "giwa/single-primary-action",
      "giwa/no-deprecated-api",
    ],
  );

  const parsed = parseSync(filePath, source, {
    lang: detectLang(filePath),
    astType: "ts",
  });
  if (!isRecord(parsed.program)) return [];

  const lineStarts = computeLineStarts(source);
  const commentTokens: ParsedCommentToken[] = Array.isArray(parsed.comments)
    ? parsed.comments.map((c) => ({
        body: c.value,
        endOffset: c.end,
      }))
    : [];
  const ignoredByLine = extractIgnoreDirectives(commentTokens, lineStarts);
  const imports = collectImports(parsed.program);
  const diagnostics: LintDiagnostic[] = [];

  const emit = (ruleId: GiwaRuleId, spanNode: AstRecord, message: string, fix?: TextEdit): void => {
    if (!activeRules.has(ruleId)) return;
    const span = getSpan(spanNode);
    if (!span) return;
    const startLc = offsetToLineColumn(lineStarts, span.start);
    if (isLineIgnored(ignoredByLine, startLc.line, ruleId)) return;
    const endLc = offsetToLineColumn(lineStarts, span.end);
    diagnostics.push({
      ruleId,
      filePath,
      line: startLc.line,
      column: startLc.column,
      endLine: endLc.line,
      endColumn: endLc.column,
      message,
      fix,
    });
  };

  const walk = (node: AstRecord): void => {
    if (getStringProp(node, "type") === "JSXElement") {
      const opening = node["openingElement"];
      if (isRecord(opening)) {
        const resolved = resolveOpeningComponent(opening, imports);
        if (resolved?.pkg === "todae" || resolved?.pkg === "giwa") {
          if (resolved.name === "Dialog.Root") {
            const roleAttr = findJsxAttribute(opening, "role");
            const roleVal = roleAttr
              ? extractStaticString(roleAttr["value"])
              : { known: false, value: null };
            if (roleVal.known && roleVal.value === "alertdialog") {
              emit(
                "giwa/no-raw-todae-primitive",
                opening,
                'Use <ConfirmDialog> from @tounsoo/giwa instead of raw <Dialog.Root role="alertdialog">.',
              );
            }
          } else if (resolved.name === "Field.Group") {
            if (
              hasDirectTodaeDescendant(node, imports, "Label.Root", "Field.Group") &&
              hasDirectTodaeDescendant(node, imports, "Field.Root", "Field.Group")
            ) {
              emit(
                "giwa/no-raw-todae-primitive",
                opening,
                "Use <FormField> from @tounsoo/giwa instead of raw <Field.Group> + <Label.Root> + <Field.Root>.",
              );
            }
          } else if (resolved.name === "Button.Root") {
            if (isIconOnlyButtonRoot(node, imports)) {
              emit(
                "giwa/no-raw-todae-primitive",
                opening,
                "Use <IconButton> from @tounsoo/giwa instead of raw icon-only <Button.Root> + <Button.Icon>.",
              );
            }
          } else if (resolved.pkg === "todae" && resolved.name === "EmptyState.Root") {
            emit(
              "giwa/no-raw-todae-primitive",
              opening,
              "Use <EmptyState> from @tounsoo/giwa instead of raw <EmptyState.Root>.",
            );
          }

          if (
            (resolved.name === "Form.Root" ||
              (resolved.pkg === "giwa" && resolved.name === "Form")) &&
            activeRules.has("giwa/single-primary-action")
          ) {
            const primaryButtons = collectPrimaryButtonsInForm(node, imports);
            for (const extraOpening of primaryButtons.slice(1)) {
              emit(
                "giwa/single-primary-action",
                extraOpening,
                'Keep a single primary commit action per form; change extra actions to variant="secondary" or use <FormActions>.',
              );
            }
          }
        } else if (resolved?.pkg === "intrinsic" && resolved.name === "form") {
          if (activeRules.has("giwa/single-primary-action")) {
            const primaryButtons = collectPrimaryButtonsInForm(node, imports);
            for (const extraOpening of primaryButtons.slice(1)) {
              emit(
                "giwa/single-primary-action",
                extraOpening,
                'Keep a single primary commit action per form; change extra actions to variant="secondary" or use <FormActions>.',
              );
            }
          }
        }
        if (resolved?.pkg === "giwa") {
          if (resolved.name === "ConfirmDialog" && activeRules.has("giwa/confirm-dialog-tone")) {
            const titleAttr = findJsxAttribute(opening, "title");
            const labelAttr = findJsxAttribute(opening, "confirmLabel");
            const titleStr = titleAttr
              ? extractStaticString(titleAttr["value"])
              : { known: false, value: null };
            const labelStr = labelAttr
              ? extractStaticString(labelAttr["value"])
              : { known: false, value: null };

            const destructive =
              (titleStr.known && titleStr.value !== null && isDestructiveCopy(titleStr.value)) ||
              (labelStr.known && labelStr.value !== null && isDestructiveCopy(labelStr.value));

            if (destructive) {
              const confirmToneAttr = findJsxAttribute(opening, "confirmTone");
              const deprecatedToneAttr = findJsxAttribute(opening, "tone");
              const effectiveAttr = confirmToneAttr ?? deprecatedToneAttr;

              if (!effectiveAttr) {
                const nameNode = opening["name"];
                const nameEnd = isRecord(nameNode) ? getNumberProp(nameNode, "end") : null;
                const fix: TextEdit | undefined =
                  nameEnd !== null
                    ? { start: nameEnd, end: nameEnd, text: ' confirmTone="critical"' }
                    : undefined;
                emit(
                  "giwa/confirm-dialog-tone",
                  opening,
                  'Use confirmTone="critical" on <ConfirmDialog> for destructive actions.',
                  fix,
                );
              } else {
                const toneVal = extractStaticString(effectiveAttr["value"]);
                if (toneVal.known && toneVal.value !== "critical") {
                  const valNode = effectiveAttr["value"];
                  const valSpan = isRecord(valNode) ? getSpan(valNode) : null;
                  const fix: TextEdit | undefined = valSpan
                    ? { start: valSpan.start, end: valSpan.end, text: '"critical"' }
                    : undefined;
                  emit(
                    "giwa/confirm-dialog-tone",
                    opening,
                    'Use confirmTone="critical" on <ConfirmDialog> for destructive actions.',
                    fix,
                  );
                }
              }
            }
          }

          if (resolved.name === "IconButton" && activeRules.has("giwa/icon-button-label")) {
            const labelAttr = findJsxAttribute(opening, "aria-label");
            let missingOrEmptyLabel = false;
            if (!labelAttr || labelAttr["value"] === null || labelAttr["value"] === undefined) {
              missingOrEmptyLabel = true;
            } else {
              const labelVal = extractStaticString(labelAttr["value"]);
              if (labelVal.known && labelVal.value !== null && labelVal.value.trim().length === 0) {
                missingOrEmptyLabel = true;
              }
            }
            if (missingOrEmptyLabel) {
              emit(
                "giwa/icon-button-label",
                opening,
                "Provide a non-empty aria-label on <IconButton> so screen readers can name the button.",
              );
            }
            if (hasVisibleJsxChildren(node)) {
              emit(
                "giwa/icon-button-label",
                opening,
                "Remove children from <IconButton> and pass the icon via the icon prop instead.",
              );
            }
          }

          const deprecatedProps = DEPRECATED_PROP_MAP[resolved.name];
          if (deprecatedProps && activeRules.has("giwa/no-deprecated-api")) {
            for (const [oldProp, newProp] of Object.entries(deprecatedProps)) {
              const oldAttr = findJsxAttribute(opening, oldProp);
              if (!oldAttr) continue;
              const nameNode = oldAttr["name"];
              const nameSpan = isRecord(nameNode) ? getSpan(nameNode) : null;
              const hasNewProp = findJsxAttribute(opening, newProp) !== null;
              const fix: TextEdit | undefined =
                nameSpan && !hasNewProp
                  ? { start: nameSpan.start, end: nameSpan.end, text: newProp }
                  : undefined;
              emit(
                "giwa/no-deprecated-api",
                opening,
                `Replace deprecated <${resolved.name} ${oldProp}> with <${resolved.name} ${newProp}>.`,
                fix,
              );
            }
          }
        }
      }
    }

    for (const child of collectChildNodes(node)) {
      walk(child);
    }
  };

  walk(parsed.program);
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column);
  return diagnostics;
}

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseSync } from "oxc-parser";
import { describe, expect, it } from "vite-plus/test";
import { GIWA_RULES } from "../src/lint/core/index";
import { asString, isRecord } from "../src/utils/isRecord";

const ROOT = resolve(import.meta.dirname, "..");

const EXPECTED_V0_COMPONENTS = [
  "GiwaProvider",
  "Text",
  "FormField",
  "FormSection",
  "FormActions",
  "ConfirmDialog",
  "PageHeader",
  "IconButton",
  "StatusBadge",
  "EmptyState",
  "Toaster",
  "AppShell",
  "DataTable",
  "FilterBar",
] as const;

function collectExportedComponentNamesFromIndex(): string[] {
  const source = readFileSync(resolve(ROOT, "src/index.ts"), "utf8");
  const parsed = parseSync("src/index.ts", source, { lang: "ts" });
  const names: string[] = [];
  if (!isRecord(parsed.program) || !Array.isArray(parsed.program["body"])) {
    return names;
  }
  for (const stmt of parsed.program["body"]) {
    if (!isRecord(stmt) || stmt["type"] !== "ExportNamedDeclaration") continue;
    if (stmt["exportKind"] === "type") continue;
    const specifiers = stmt["specifiers"];
    if (!Array.isArray(specifiers)) continue;
    for (const spec of specifiers) {
      if (!isRecord(spec) || spec["exportKind"] === "type") continue;
      const exported = spec["exported"];
      const name =
        isRecord(exported) && typeof exported["name"] === "string" ? exported["name"] : "";
      if (/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
        names.push(name);
      }
    }
  }
  return names.sort();
}

describe("Giwa manifest.json and agent surfaces", () => {
  it("covers every exported component in src/index.ts and every Rule Core rule", () => {
    const manifestPath = resolve(ROOT, "manifest.json");
    expect(existsSync(manifestPath)).toBe(true);

    const parsed: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));
    expect(isRecord(parsed)).toBe(true);
    if (!isRecord(parsed)) return;

    expect(parsed["schemaVersion"]).toBe(1);
    expect(parsed["packageName"]).toBe("@tounsoo/giwa");
    expect(parsed["todaeVersion"]).toBe("0.13.0");

    const components = parsed["components"];
    expect(Array.isArray(components)).toBe(true);
    if (!Array.isArray(components)) return;

    const componentNames = components
      .filter(isRecord)
      .map((entry) => asString(entry["name"]))
      .sort();

    expect(componentNames).toEqual(collectExportedComponentNamesFromIndex());
    for (const expectedName of EXPECTED_V0_COMPONENTS) {
      expect(componentNames).toContain(expectedName);
    }

    for (const comp of components) {
      expect(isRecord(comp)).toBe(true);
      if (!isRecord(comp)) continue;
      const docsPath = comp["docsPath"];
      expect(typeof docsPath).toBe("string");
      if (typeof docsPath === "string") {
        expect(existsSync(resolve(ROOT, docsPath))).toBe(true);
      }
      expect(Array.isArray(comp["props"])).toBe(true);
      expect(Array.isArray(comp["todaePrimitives"])).toBe(true);
      expect(Array.isArray(comp["do"])).toBe(true);
      expect(Array.isArray(comp["dont"])).toBe(true);
      expect(typeof comp["example"]).toBe("string");
    }

    const rules = parsed["rules"];
    expect(Array.isArray(rules)).toBe(true);
    if (!Array.isArray(rules)) return;
    const ruleIds = rules
      .filter(isRecord)
      .map((r) => asString(r["id"]))
      .sort();
    expect(ruleIds).toEqual(GIWA_RULES.map((r) => r.id).sort());

    const exportsMap = parsed["exports"];
    expect(isRecord(exportsMap)).toBe(true);
    if (isRecord(exportsMap)) {
      expect(exportsMap["./skills/*"]).toBe("./skills/*");
      expect(exportsMap["./primitives"]).toBeUndefined();
    }

    const componentsList = parsed["components"];
    expect(Array.isArray(componentsList)).toBe(true);
    if (Array.isArray(componentsList)) {
      const compNames = componentsList.filter(isRecord).map((c) => asString(c["name"]));
      expect(compNames).toHaveLength(61);
      for (const expectedComp of [
        "Button",
        "ButtonGroup",
        "Link",
        "Stack",
        "Grid",
        "Card",
        "Separator",
        "ScrollArea",
        "Form",
        "TextInput",
        "Textarea",
        "Select",
        "NumberInput",
        "Checkbox",
        "Switch",
        "RadioGroup",
        "Slider",
        "ToggleGroup",
        "OptionList",
        "Tabs",
        "Breadcrumbs",
        "Pagination",
        "Nav",
        "Dialog",
        "Popover",
        "Tooltip",
        "Coachmark",
        "Badge",
        "Avatar",
        "Chip",
        "Progress",
        "Meter",
        "DataList",
        "Steps",
        "Code",
        "Kbd",
        "VisuallyHidden",
      ]) {
        expect(compNames).toContain(expectedComp);
      }

      const byName = new Map(componentsList.filter(isRecord).map((c) => [asString(c["name"]), c]));
      for (const fieldComp of ["TextInput", "Textarea", "Select", "NumberInput"]) {
        const spec = byName.get(fieldComp);
        expect(spec).toBeDefined();
        const propNames =
          spec && Array.isArray(spec["props"])
            ? spec["props"].filter(isRecord).map((p) => asString(p["name"]))
            : [];
        for (const shellProp of [
          "id",
          "name",
          "disabled",
          "invalid",
          "customValidity",
          "shellClassName",
        ]) {
          expect(propNames).toContain(shellProp);
        }
      }

      const numSpec = byName.get("NumberInput");
      const numProps =
        numSpec && Array.isArray(numSpec["props"])
          ? numSpec["props"].filter(isRecord).map((p) => asString(p["name"]))
          : [];
      expect(numProps).toContain("leadingIcon");
      expect(numProps).toContain("prefix");
      expect(numProps).toContain("suffix");

      const olSpec = byName.get("OptionList");
      const olPropsMap = new Map(
        olSpec && Array.isArray(olSpec["props"])
          ? olSpec["props"].filter(isRecord).map((p) => [asString(p["name"]), p])
          : [],
      );
      expect(olPropsMap.get("value")?.["required"]).toBe(true);
      expect(olPropsMap.get("onValueChange")?.["required"]).toBe(true);
    }

    expect(parsed["reexportedPrimitives"]).toEqual([]);

    const tokensMeta = parsed["tokens"];
    expect(isRecord(tokensMeta)).toBe(true);
    if (isRecord(tokensMeta)) {
      for (const roleKey of ["layoutRoles", "radiusRoles", "shadowRoles", "surfaceRoles"]) {
        const list = tokensMeta[roleKey];
        expect(Array.isArray(list), `Expected ${roleKey} array`).toBe(true);
        if (Array.isArray(list)) {
          expect(list.length, `Expected non-empty ${roleKey}`).toBeGreaterThan(0);
          for (const cssVar of list) {
            expect(typeof cssVar).toBe("string");
            expect(String(cssVar)).toMatch(/^--giwa-/);
          }
        }
      }
    }
  });

  it("ships standalone llms.txt, skills, and consumer docs without direct @tounsoo/todae imports", () => {
    const llmsPath = resolve(ROOT, "llms.txt");
    const setupSkillPath = resolve(ROOT, "skills/giwa-setup/SKILL.md");
    expect(existsSync(llmsPath)).toBe(true);
    expect(existsSync(setupSkillPath)).toBe(true);

    const llms = readFileSync(llmsPath, "utf8");
    expect(llms).toContain("@tounsoo/giwa");
    expect(llms).toContain("@tounsoo/giwa/tokens.css");
    expect(llms).toContain("@tounsoo/giwa/styles.css");
    expect(llms).not.toContain("@tounsoo/todae/todae.css");
    expect(llms).toContain("giwa lint");

    const setupSkill = readFileSync(setupSkillPath, "utf8");
    expect(setupSkill).not.toContain("@tounsoo/todae/todae.css");

    const docsDirs = [
      resolve(ROOT, "docs/components"),
      resolve(ROOT, "docs/patterns/en"),
      resolve(ROOT, "docs/patterns/ko"),
    ];
    for (const dir of docsDirs) {
      for (const file of readdirSync(dir)) {
        if (!file.endsWith(".md")) continue;
        const text = readFileSync(resolve(dir, file), "utf8");
        expect(text, `Unexpected JS import in ${file}`).not.toMatch(
          /from\s+["']@tounsoo\/todae["']/,
        );
        expect(text, `Unexpected todae.css import in ${file}`).not.toContain(
          "@tounsoo/todae/todae.css",
        );
      }
    }
  });

  it("passes scripts/generate-manifest.ts --check without drift", () => {
    const scriptPath = resolve(ROOT, "scripts/generate-manifest.ts");
    expect(existsSync(scriptPath)).toBe(true);
    execFileSync(
      process.execPath,
      ["--experimental-strip-types", "--no-warnings", scriptPath, "--check"],
      { cwd: ROOT, encoding: "utf8", stdio: "pipe" },
    );
  }, 15_000);
});

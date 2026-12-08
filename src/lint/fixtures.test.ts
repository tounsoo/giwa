import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { asString, isRecord } from "../utils/isRecord";
import { OXLINT_CAPABILITIES } from "./adapters/oxlint";
import { applyFixes, GIWA_RULES, lintText } from "./core/index";

const ROOT = resolve(import.meta.dirname, "../..");
const FIXTURES_DIR = resolve(ROOT, "fixtures/lint");

interface ExpectedDiagnostic {
  readonly ruleId: string;
  readonly line: number;
  readonly message: string;
}

function parseExpectedDiagnostics(jsonPath: string): ExpectedDiagnostic[] {
  const parsed: unknown = JSON.parse(readFileSync(jsonPath, "utf8"));
  if (!Array.isArray(parsed)) {
    throw new Error(`Expected array in ${jsonPath}`);
  }
  return parsed.map((item) => {
    if (
      !isRecord(item) ||
      typeof item["ruleId"] !== "string" ||
      typeof item["line"] !== "number" ||
      typeof item["message"] !== "string"
    ) {
      throw new Error(`Expected typed diagnostic object in ${jsonPath}`);
    }
    return {
      ruleId: item["ruleId"],
      line: item["line"],
      message: item["message"],
    };
  });
}

interface VpDiagnosticRecord extends ExpectedDiagnostic {
  readonly filename: string;
}

function normalizeOxlintJson(stdout: string): VpDiagnosticRecord[] {
  const parsed: unknown = JSON.parse(stdout);
  if (!isRecord(parsed) || !Array.isArray(parsed["diagnostics"])) {
    throw new Error("Unexpected vp lint --format json output");
  }
  const results: VpDiagnosticRecord[] = [];
  for (const item of parsed["diagnostics"]) {
    if (!isRecord(item)) continue;
    const code = item["code"];
    if (typeof code !== "string" || !code.startsWith("giwa(")) continue;
    const ruleName = code.slice("giwa(".length, -1);
    const labels = item["labels"];
    let line = 0;
    if (Array.isArray(labels) && labels.length > 0 && isRecord(labels[0])) {
      const span = labels[0]["span"];
      if (isRecord(span) && typeof span["line"] === "number") {
        line = span["line"];
      }
    }
    results.push({
      filename: asString(item["filename"]),
      ruleId: `giwa/${ruleName}`,
      line,
      message: asString(item["message"]),
    });
  }
  return results;
}

function runVpLintJson(
  targetPaths: readonly string[],
  viteConfigPath: string,
  fix = false,
): VpDiagnosticRecord[] {
  const vpBin = resolve(ROOT, "node_modules/.bin/vp");
  const args = ["lint", "-c", viteConfigPath, "-f", "json"];
  if (fix) args.push("--fix");
  args.push(...targetPaths);

  let stdout = "";
  try {
    stdout = execFileSync(vpBin, args, { cwd: ROOT, encoding: "utf8", stdio: "pipe" });
  } catch (error: unknown) {
    if (isRecord(error) && typeof error["stdout"] === "string") {
      stdout = error["stdout"];
    } else {
      throw error;
    }
  }
  return normalizeOxlintJson(stdout);
}

describe("Shared lint fixture parity suite", () => {
  const ruleDirs = readdirSync(FIXTURES_DIR).sort();

  it("covers every registered Giwa rule in fixtures/lint", () => {
    const ruleIds = GIWA_RULES.map((r) => r.id.replace("giwa/", "")).sort();
    expect(ruleDirs).toEqual(ruleIds);
  });

  it("matches Rule Core diagnostics and autofixes identically across all 8 rule fixtures", () => {
    for (const dirName of ruleDirs) {
      const dirPath = join(FIXTURES_DIR, dirName);
      const files = readdirSync(dirPath);
      const failFile = files.find(
        (f) => f.startsWith("fail.") && !f.endsWith(".json") && !f.includes(".fixed."),
      );
      const passFile = files.find((f) => f.startsWith("pass."));
      const expectedPath = join(dirPath, "fail.expected.json");

      expect(failFile).toBeDefined();
      expect(passFile).toBeDefined();
      expect(existsSync(expectedPath)).toBe(true);
      if (!failFile || !passFile) continue;

      const failPath = join(dirPath, failFile);
      const passPath = join(dirPath, passFile);
      const expected = parseExpectedDiagnostics(expectedPath);

      const failResult = lintText(readFileSync(failPath, "utf8"), failPath);
      const actual = failResult.map((d) => ({
        ruleId: d.ruleId,
        line: d.line,
        message: d.message,
      }));
      expect(actual).toEqual(expected);

      const passResult = lintText(readFileSync(passPath, "utf8"), passPath);
      expect(passResult).toEqual([]);

      const ext = failFile.endsWith(".css") ? ".css" : ".tsx";
      const fixedFixturePath = join(dirPath, `fail.fixed${ext}`);
      if (existsSync(fixedFixturePath)) {
        const fixed = applyFixes(readFileSync(failPath, "utf8"), failResult);
        expect(fixed.output).toBe(readFileSync(fixedFixturePath, "utf8"));
      }
    }
  });

  it("matches real vp lint (Oxlint JS plugin) diagnostics and autofixes on all TS/TSX fixtures", () => {
    const pluginPath = resolve(ROOT, "dist/lint/oxlint.mjs");
    expect(existsSync(pluginPath)).toBe(true);

    const tmp = mkdtempSync(join(tmpdir(), "giwa-oxlint-parity-"));
    try {
      const configPath = join(tmp, "vite.config.mjs");
      const rulesBlock = Object.fromEntries(
        OXLINT_CAPABILITIES.supportedRules.map((id) => [id, "error"]),
      );
      writeFileSync(
        configPath,
        `export default { lint: { jsPlugins: [${JSON.stringify(pluginPath)}], rules: ${JSON.stringify(rulesBlock)} } };\n`,
        "utf8",
      );

      const failTargets: {
        dirName: string;
        targetFail: string;
        targetPass: string;
        hasFix: boolean;
      }[] = [];
      const allTargetFiles: string[] = [];
      const fixableFiles: string[] = [];

      for (const dirName of ruleDirs) {
        const dirPath = join(FIXTURES_DIR, dirName);
        const failFile = readdirSync(dirPath).find((f) => f === "fail.tsx");
        if (!failFile) continue;

        const targetFail = join(tmp, `${dirName}-fail.tsx`);
        const targetPass = join(tmp, `${dirName}-pass.tsx`);
        cpSync(join(dirPath, "fail.tsx"), targetFail);
        cpSync(join(dirPath, "pass.tsx"), targetPass);
        const hasFix = existsSync(join(dirPath, "fail.fixed.tsx"));

        failTargets.push({ dirName, targetFail, targetPass, hasFix });
        allTargetFiles.push(targetFail, targetPass);
        if (hasFix) fixableFiles.push(targetFail);
      }

      const oxAll = runVpLintJson(allTargetFiles, configPath);
      for (const entry of failTargets) {
        const expected = parseExpectedDiagnostics(
          join(FIXTURES_DIR, entry.dirName, "fail.expected.json"),
        );
        const failDiags = oxAll
          .filter((d) => d.filename === entry.targetFail)
          .map(({ ruleId, line, message }) => ({ ruleId, line, message }));
        const passDiags = oxAll.filter((d) => d.filename === entry.targetPass);
        expect(failDiags).toEqual(expected);
        expect(passDiags).toEqual([]);
      }

      if (fixableFiles.length > 0) {
        runVpLintJson(fixableFiles, configPath, true);
        for (const entry of failTargets) {
          if (!entry.hasFix) continue;
          expect(readFileSync(entry.targetFail, "utf8")).toBe(
            readFileSync(join(FIXTURES_DIR, entry.dirName, "fail.fixed.tsx"), "utf8"),
          );
        }
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 30_000);

  it("matches `giwa lint` subprocess diagnostics and autofixes on all 8 rule fixtures", () => {
    const cliPath = resolve(ROOT, "dist/cli.mjs");
    expect(existsSync(cliPath)).toBe(true);

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-parity-"));
    try {
      const targetFiles: {
        dirName: string;
        targetFail: string;
        targetPass: string;
        hasFix: boolean;
        ext: string;
      }[] = [];
      const allPaths: string[] = [];
      const fixPaths: string[] = [];

      for (const dirName of ruleDirs) {
        const dirPath = join(FIXTURES_DIR, dirName);
        const files = readdirSync(dirPath);
        const failFile = files.find(
          (f) => f.startsWith("fail.") && !f.endsWith(".json") && !f.includes(".fixed."),
        );
        const passFile = files.find((f) => f.startsWith("pass."));
        if (!failFile || !passFile) continue;

        const ext = failFile.endsWith(".css") ? ".css" : ".tsx";
        const targetFail = join(tmp, `${dirName}-fail${ext}`);
        const targetPass = join(tmp, `${dirName}-pass${ext}`);
        cpSync(join(dirPath, failFile), targetFail);
        cpSync(join(dirPath, passFile), targetPass);
        const hasFix = existsSync(join(dirPath, `fail.fixed${ext}`));

        targetFiles.push({ dirName, targetFail, targetPass, hasFix, ext });
        allPaths.push(targetFail, targetPass);
        if (hasFix) fixPaths.push(targetFail);
      }

      let rawJson = "";
      try {
        rawJson = execFileSync(process.execPath, [cliPath, "lint", "--json", ...allPaths], {
          cwd: ROOT,
          encoding: "utf8",
          stdio: "pipe",
        });
      } catch (error: unknown) {
        if (isRecord(error) && typeof error["stdout"] === "string") {
          rawJson = error["stdout"];
        } else {
          throw error;
        }
      }

      const parsed: unknown = JSON.parse(rawJson);
      expect(isRecord(parsed)).toBe(true);
      if (!isRecord(parsed)) return;
      expect(Array.isArray(parsed["diagnostics"])).toBe(true);
      if (!Array.isArray(parsed["diagnostics"])) return;

      for (const entry of targetFiles) {
        const expected = parseExpectedDiagnostics(
          join(FIXTURES_DIR, entry.dirName, "fail.expected.json"),
        );
        const failDiags = parsed["diagnostics"]
          .filter(
            (d): d is Record<string, unknown> => isRecord(d) && d["filePath"] === entry.targetFail,
          )
          .map((d) => ({
            ruleId: asString(d["ruleId"]),
            line: typeof d["line"] === "number" ? d["line"] : 0,
            message: asString(d["message"]),
          }));
        const passDiags = parsed["diagnostics"].filter(
          (d) => isRecord(d) && d["filePath"] === entry.targetPass,
        );
        expect(failDiags).toEqual(expected);
        expect(passDiags).toEqual([]);
      }

      expect(fixPaths.length).toBeGreaterThan(0);
      execFileSync(process.execPath, [cliPath, "lint", "--fix", "--json", ...fixPaths], {
        cwd: ROOT,
        encoding: "utf8",
        stdio: "pipe",
      });
      for (const entry of targetFiles) {
        if (!entry.hasFix) continue;
        expect(readFileSync(entry.targetFail, "utf8")).toBe(
          readFileSync(join(FIXTURES_DIR, entry.dirName, `fail.fixed${entry.ext}`), "utf8"),
        );
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 15_000);

  it("requires a non-empty reason for giwa-ignore suppression and handles JSX apostrophes", () => {
    const cssWithoutReason = `/* giwa-ignore-next-line giwa/no-important */\n.a { color: var(--todae-color-fg-default) !important; }\n`;
    const cssWithReason = `/* giwa-ignore-next-line giwa/no-important: legacy email table reset */\n.a { color: var(--todae-color-fg-default) !important; }\n`;
    expect(lintText(cssWithoutReason, "test.css")).toHaveLength(1);
    expect(lintText(cssWithReason, "test.css")).toHaveLength(0);

    const tsxWithApostrophe = `import { ConfirmDialog } from "@tounsoo/giwa";
export function Demo() {
  return (
    <div>
      <p>It's safe below</p>
      {/* giwa-ignore-next-line giwa/confirm-dialog-tone: approved low-risk copy */}
      <ConfirmDialog open title="Delete temporary preview?" description="Ok." onConfirm={() => {}} />
    </div>
  );
}
`;
    expect(lintText(tsxWithApostrophe, "demo.tsx")).toEqual([]);

    const tsxWithTemplateLiteral = `import { ConfirmDialog } from "@tounsoo/giwa";
const note = \`Can't fail with \\\`backticks\\\` \${1 + 1}\`;
// giwa-ignore-next-line giwa/confirm-dialog-tone: justified by workflow
export const SafeAfterTemplate = () => <ConfirmDialog open title="Delete preview?" description={note} onConfirm={() => {}} />;

const fakeCommentInTemplate = \`
// giwa-ignore-next-line giwa/confirm-dialog-tone: not a real comment\`;
export const RealFailure = () => <ConfirmDialog open title="Delete item?" description={fakeCommentInTemplate} onConfirm={() => {}} />;
`;
    const templateDiags = lintText(tsxWithTemplateLiteral, "template.tsx");
    expect(templateDiags).toHaveLength(1);
    expect(templateDiags[0]?.ruleId).toBe("giwa/confirm-dialog-tone");
    expect(templateDiags[0]?.line).toBe(8);
  });

  it("coordinates co-occurring ConfirmDialog autofixes and handles .ts generics and CSS edge cases", () => {
    const combined = `import { ConfirmDialog } from "@tounsoo/giwa";
export function Bad() {
  return <ConfirmDialog open title="Delete item?" description="Permanent." tone="primary" onConfirm={() => {}} />;
}
`;
    const diags = lintText(combined, "combined.tsx");
    const fixed = applyFixes(combined, diags);
    expect(fixed.output).toContain('confirmTone="critical"');
    expect(fixed.output).not.toContain("tone=");
    expect(lintText(fixed.output, "combined.tsx")).toEqual([]);

    const tsGenerics = `export const identity = <T>(value: T): T => value;\n`;
    expect(lintText(tsGenerics, "generic.ts")).toEqual([]);

    const cssMixed = `.btn {\n  background-color: color-mix(in oklch, var(--todae-color-accent) 80%, transparent);\n  color: /* !important */ var(--todae-color-fg-default) ! important;\n}\n`;
    const cssDiags = lintText(cssMixed, "mixed.css");
    expect(cssDiags).toHaveLength(1);
    expect(cssDiags[0]?.ruleId).toBe("giwa/no-important");
    const fixedCss = applyFixes(cssMixed, cssDiags);
    expect(fixedCss.output).toBe(
      `.btn {\n  background-color: color-mix(in oklch, var(--todae-color-accent) 80%, transparent);\n  color: /* !important */ var(--todae-color-fg-default);\n}\n`,
    );
  });
});

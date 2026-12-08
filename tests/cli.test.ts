import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { lintText } from "../src/lint/core/index";
import { isRecord } from "./helpers";

const ROOT = resolve(import.meta.dirname, "..");

function resolveCliPath(): string {
  const pkgRaw: unknown = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
  if (!isRecord(pkgRaw) || !isRecord(pkgRaw["bin"]) || typeof pkgRaw["bin"]["giwa"] !== "string") {
    throw new Error("Expected bin.giwa in package.json");
  }
  return resolve(ROOT, pkgRaw["bin"]["giwa"]);
}

interface CliRunResult {
  readonly status: number;
  readonly stdout: string;
  readonly stderr: string;
}

function runCli(args: readonly string[], cwd = ROOT): CliRunResult {
  const cliPath = resolveCliPath();
  try {
    const stdout = execFileSync(process.execPath, [cliPath, ...args], {
      cwd,
      encoding: "utf8",
      stdio: "pipe",
    });
    return { status: 0, stdout, stderr: "" };
  } catch (error: unknown) {
    if (isRecord(error)) {
      return {
        status: typeof error["status"] === "number" ? error["status"] : 1,
        stdout: typeof error["stdout"] === "string" ? error["stdout"] : "",
        stderr: typeof error["stderr"] === "string" ? error["stderr"] : "",
      };
    }
    throw error;
  }
}

describe("giwa CLI", () => {
  it("runs `giwa lint --json`, `giwa lint --fix`, and fails cleanly on missing paths", () => {
    const cliPath = resolveCliPath();
    expect(existsSync(cliPath)).toBe(true);

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-lint-"));
    try {
      const targetCss = join(tmp, "bad.css");
      cpSync(resolve(ROOT, "fixtures/lint/no-important/fail.css"), targetCss);

      const failRun = runCli(["lint", "--json", targetCss], tmp);
      expect(failRun.status).toBe(1);
      const parsed: unknown = JSON.parse(failRun.stdout);
      expect(isRecord(parsed)).toBe(true);
      if (!isRecord(parsed)) return;
      expect(Array.isArray(parsed["diagnostics"])).toBe(true);
      if (!Array.isArray(parsed["diagnostics"])) return;
      expect(parsed["diagnostics"]).toHaveLength(1);

      const fixRun = runCli(["lint", "--fix", "--json", targetCss], tmp);
      expect(fixRun.status).toBe(0);
      expect(readFileSync(targetCss, "utf8")).toBe(
        readFileSync(resolve(ROOT, "fixtures/lint/no-important/fail.fixed.css"), "utf8"),
      );

      const missingRun = runCli(["lint", join(tmp, "does-not-exist.tsx")], tmp);
      expect(missingRun.status).toBe(1);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("runs `giwa doctor --json` validating standalone apps, exact @tounsoo/todae pins, and CSS stylesheet cascade order", () => {
    const repoCheck = runCli(["doctor", "--json"]);
    expect(repoCheck.status).toBe(0);
    const parsed: unknown = JSON.parse(repoCheck.stdout);
    expect(isRecord(parsed)).toBe(true);
    if (!isRecord(parsed)) return;
    expect(parsed["ok"]).toBe(true);
    expect(Array.isArray(parsed["adapters"])).toBe(true);
    if (Array.isArray(parsed["adapters"])) {
      const adapterNames = parsed["adapters"]
        .filter(isRecord)
        .map((a) => (typeof a["adapter"] === "string" ? a["adapter"] : ""))
        .sort();
      expect(adapterNames).toEqual(["biome", "eslint", "oxlint"]);
    }

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-doctor-"));
    try {
      mkdirSync(join(tmp, "src"), { recursive: true });
      writeFileSync(
        join(tmp, "package.json"),
        JSON.stringify({ name: "standalone-app", dependencies: { "@tounsoo/giwa": "0.0.1" } }),
      );
      writeFileSync(join(tmp, "src/main.tsx"), `import "@tounsoo/giwa/styles.css";\n`);
      const standaloneApp = runCli(["doctor", "--json"], tmp);
      expect(standaloneApp.status).toBe(0);
      const standaloneParsed: unknown = JSON.parse(standaloneApp.stdout);
      expect(isRecord(standaloneParsed) && standaloneParsed["ok"]).toBe(true);
      if (isRecord(standaloneParsed) && Array.isArray(standaloneParsed["checks"])) {
        const statuses = new Map<string, unknown>();
        for (const check of standaloneParsed["checks"]) {
          if (isRecord(check) && typeof check["id"] === "string") {
            statuses.set(check["id"], check["status"]);
          }
        }
        expect(statuses.get("todae-pin")).toBe("pass");
        expect(statuses.get("stylesheets")).toBe("pass");
      }

      writeFileSync(
        join(tmp, "src/main.tsx"),
        `import "@tounsoo/giwa/tokens.css";\nimport "@tounsoo/giwa/styles.css";\n`,
      );
      expect(runCli(["doctor", "--json"], tmp).status).toBe(0);

      writeFileSync(join(tmp, "src/main.tsx"), `import "@tounsoo/giwa/tokens.css";\n`);
      expect(runCli(["doctor", "--json"], tmp).status).toBe(1);

      writeFileSync(
        join(tmp, "src/main.tsx"),
        `import "@tounsoo/giwa/styles.css";\nimport "@tounsoo/giwa/tokens.css";\n`,
      );
      expect(runCli(["doctor", "--json"], tmp).status).toBe(1);

      writeFileSync(
        join(tmp, "package.json"),
        JSON.stringify({ name: "good-app", dependencies: { "@tounsoo/todae": "0.13.0" } }),
      );
      writeFileSync(
        join(tmp, "src/main.tsx"),
        `import "@tounsoo/todae/todae.css";\nimport "@tounsoo/giwa/tokens.css";\nimport "@tounsoo/giwa/styles.css";\n`,
      );
      expect(runCli(["doctor", "--json"], tmp).status).toBe(0);

      writeFileSync(
        join(tmp, "src/main.tsx"),
        `import "@tounsoo/giwa/styles.css";\nimport "@tounsoo/giwa/tokens.css";\nimport "@tounsoo/todae/todae.css";\n`,
      );
      expect(runCli(["doctor", "--json"], tmp).status).toBe(1);

      writeFileSync(
        join(tmp, "package.json"),
        JSON.stringify({ name: "bad-app", dependencies: { "@tounsoo/todae": "^0.13.0" } }),
      );
      expect(runCli(["doctor", "--json"], tmp).status).toBe(1);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("prints full component contracts with `giwa info` and rejects unknown components", () => {
    const infoRun = runCli(["info", "ConfirmDialog", "--json"]);
    expect(infoRun.status).toBe(0);
    const parsed: unknown = JSON.parse(infoRun.stdout);
    expect(isRecord(parsed)).toBe(true);
    if (!isRecord(parsed)) return;
    expect(parsed["name"]).toBe("ConfirmDialog");
    expect(parsed["docsPath"]).toBe("docs/components/ConfirmDialog.md");

    const textRun = runCli(["info", "ConfirmDialog"]);
    expect(textRun.status).toBe(0);
    expect(textRun.stdout).toContain("Props:");
    expect(textRun.stdout).toContain("A11y:");
    expect(textRun.stdout).toContain("Do:");
    expect(textRun.stdout).toContain("Don't:");

    const buttonJsonRun = runCli(["info", "Button", "--json"]);
    expect(buttonJsonRun.status).toBe(0);
    const buttonParsed: unknown = JSON.parse(buttonJsonRun.stdout);
    expect(isRecord(buttonParsed)).toBe(true);
    if (isRecord(buttonParsed)) {
      expect(buttonParsed["name"]).toBe("Button");
      expect(buttonParsed["importPath"]).toBe("@tounsoo/giwa");
      expect(buttonParsed["docsPath"]).toBe("docs/components/Button.md");
    }

    const textInputJsonRun = runCli(["info", "TextInput", "--json"]);
    expect(textInputJsonRun.status).toBe(0);
    const textInputParsed: unknown = JSON.parse(textInputJsonRun.stdout);
    expect(isRecord(textInputParsed)).toBe(true);
    if (isRecord(textInputParsed)) {
      expect(textInputParsed["name"]).toBe("TextInput");
      expect(textInputParsed["importPath"]).toBe("@tounsoo/giwa");
      expect(textInputParsed["docsPath"]).toBe("docs/components/TextInput.md");
    }

    const tabsJsonRun = runCli(["info", "Tabs", "--json"]);
    expect(tabsJsonRun.status).toBe(0);
    const tabsParsed: unknown = JSON.parse(tabsJsonRun.stdout);
    expect(isRecord(tabsParsed)).toBe(true);
    if (isRecord(tabsParsed)) {
      expect(tabsParsed["name"]).toBe("Tabs");
      expect(tabsParsed["importPath"]).toBe("@tounsoo/giwa");
      expect(tabsParsed["docsPath"]).toBe("docs/components/Tabs.md");
    }

    const tabsTextRun = runCli(["info", "Tabs"]);
    expect(tabsTextRun.status).toBe(0);
    expect(tabsTextRun.stdout).toContain("Props:");
    expect(tabsTextRun.stdout).toContain("A11y:");
    expect(tabsTextRun.stdout).toContain("Do:");
    expect(tabsTextRun.stdout).toContain("Don't:");

    const removedAlertRun = runCli(["info", "Alert"]);
    expect(removedAlertRun.status).toBe(1);

    const missingRun = runCli(["info", "NonExistentWidget"]);
    expect(missingRun.status).toBe(1);
  });

  it("supports `giwa pattern`, rejects path traversal, and generates standalone lint-clean starter TSX with `giwa scaffold`", () => {
    const patternList = runCli(["pattern", "--json"]);
    expect(patternList.status).toBe(0);

    const traversalRun = runCli(["pattern", "../manifest"]);
    expect(traversalRun.status).toBe(1);

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-scaffold-"));
    try {
      for (const template of ["confirm-dialog", "form", "page"]) {
        const outFile = join(tmp, `${template}.tsx`);
        const scaffoldRun = runCli(["scaffold", template, "--out", outFile]);
        expect(scaffoldRun.status).toBe(0);
        expect(existsSync(outFile)).toBe(true);
        const generated = readFileSync(outFile, "utf8");
        expect(generated).toContain('from "@tounsoo/giwa"');
        expect(generated).not.toContain("@tounsoo/todae");
        expect(lintText(generated, outFile)).toEqual([]);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

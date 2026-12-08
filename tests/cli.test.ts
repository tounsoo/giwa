import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
  it("runs `giwa lint --json` and `giwa lint --fix` via dist binary", () => {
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
      if (isRecord(parsed) && Array.isArray(parsed["diagnostics"])) {
        expect(parsed["diagnostics"]).toHaveLength(1);
      }

      const fixRun = runCli(["lint", "--fix", "--json", targetCss], tmp);
      expect(fixRun.status).toBe(0);
      expect(readFileSync(targetCss, "utf8")).toBe(
        readFileSync(resolve(ROOT, "fixtures/lint/no-important/fail.fixed.css"), "utf8"),
      );
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("runs `giwa doctor --json` and detects semver ranges on @tounsoo/todae", () => {
    const repoCheck = runCli(["doctor", "--json"]);
    expect(repoCheck.status).toBe(0);
    const parsed: unknown = JSON.parse(repoCheck.stdout);
    expect(isRecord(parsed)).toBe(true);
    if (isRecord(parsed)) {
      expect(parsed["ok"]).toBe(true);
      expect(Array.isArray(parsed["adapters"])).toBe(true);
    }

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-doctor-"));
    try {
      writeFileSync(
        join(tmp, "package.json"),
        JSON.stringify({ name: "bad-app", dependencies: { "@tounsoo/todae": "^0.13.0" } }),
      );
      const badCheck = runCli(["doctor", "--json"], tmp);
      expect(badCheck.status).toBe(1);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("prints component contracts with `giwa info` and fails cleanly for unknown components", () => {
    const infoRun = runCli(["info", "ConfirmDialog", "--json"]);
    expect(infoRun.status).toBe(0);
    const parsed: unknown = JSON.parse(infoRun.stdout);
    expect(isRecord(parsed)).toBe(true);
    if (isRecord(parsed)) {
      expect(parsed["name"]).toBe("ConfirmDialog");
      expect(parsed["docsPath"]).toBe("docs/components/ConfirmDialog.md");
    }

    const missingRun = runCli(["info", "NonExistentWidget"]);
    expect(missingRun.status).toBe(1);
  });

  it("supports `giwa pattern` and `giwa scaffold` generating lint-clean starter TSX", () => {
    const patternList = runCli(["pattern", "--json"]);
    expect(patternList.status).toBe(0);

    const tmp = mkdtempSync(join(tmpdir(), "giwa-cli-scaffold-"));
    try {
      const outFile = join(tmp, "StarterPage.tsx");
      const scaffoldRun = runCli(["scaffold", "confirm-dialog", "--out", outFile]);
      expect(scaffoldRun.status).toBe(0);
      expect(existsSync(outFile)).toBe(true);
      const generated = readFileSync(outFile, "utf8");
      expect(generated).toContain("ConfirmDialog");
      expect(lintText(generated, outFile)).toEqual([]);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

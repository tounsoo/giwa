import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import {
  formatAdoptionHtml,
  formatAdoptionJson,
  formatAdoptionMarkdown,
  scanAdoption,
} from "../src/adoption/index";
import { isRecord } from "../src/utils/isRecord";

const ROOT = resolve(import.meta.dirname, "..");

describe("Giwa adoption scanner & CLI dashboard", () => {
  it("counts verified @tounsoo/giwa imports only, ignores local same-named components, and outputs escaped reports", () => {
    const tmp = mkdtempSync(join(tmpdir(), "giwa-adopt-<test>-"));
    try {
      mkdirSync(join(tmp, "src"), { recursive: true });
      writeFileSync(
        join(tmp, "src/GoodPage.TSX"),
        `import * as Giwa from "@tounsoo/giwa";
import { FormField as GField, PageHeader } from "@tounsoo/giwa";
export function GoodPage() {
  return (
    <main>
      <PageHeader title="Good" />
      <GField label="Name"><input /></GField>
      <Giwa.ConfirmDialog open={false} title="Archive?" description="Safe." onConfirm={() => {}} />
    </main>
  );
}
`,
        "utf8",
      );
      writeFileSync(
        join(tmp, "src/LocalWrapperPage.tsx"),
        `import { EmptyState } from "@tounsoo/todae";
function ConfirmDialog() {
  return null;
}
export function LocalWrapperPage() {
  return (
    <div>
      <ConfirmDialog />
      <EmptyState.Root />
    </div>
  );
}
`,
        "utf8",
      );
      writeFileSync(
        join(tmp, "src/legacy.css"),
        `.legacy { color: #ff0000; padding: 12px !important; }\n`,
        "utf8",
      );

      const report = scanAdoption(["src"], tmp);
      expect(report.totals.filesScanned).toBe(3);
      // Local non-@tounsoo/giwa <ConfirmDialog /> must NOT inflate giwaUsages.
      expect(report.totals.giwaUsages).toBe(3);
      expect(report.totals.rawPrimitiveViolations).toBe(1);
      expect(report.totals.cssViolations).toBe(3);
      expect(report.totals.adoptionPercent).toBe(75);
      expect(report.giwaComponentsDetected["ConfirmDialog"]).toBe(1);
      expect(report.giwaComponentsDetected["FormField"]).toBe(1);
      expect(report.giwaComponentsDetected["PageHeader"]).toBe(1);

      const jsonText = formatAdoptionJson(report);
      const parsed: unknown = JSON.parse(jsonText);
      expect(isRecord(parsed)).toBe(true);

      const md = formatAdoptionMarkdown(report);
      expect(md).toContain("# Giwa Adoption Report");
      expect(md).toContain("**Adoption Rate**: 75%");
      expect(md).toContain("src/GoodPage.TSX");

      const html = formatAdoptionHtml(report);
      expect(html).toContain("<!doctype html>");
      expect(html).toContain("75%");
      expect(html).toContain("&lt;test&gt;");
      expect(html).not.toContain("<test>");

      const cliPath = resolve(ROOT, "dist/cli.mjs");
      const outHtml = join(tmp, "reports/adopt.html");
      execFileSync(
        process.execPath,
        [cliPath, "adopt", join(tmp, "src"), "--format", "html", "--out", outHtml],
        { cwd: ROOT, encoding: "utf8" },
      );
      expect(existsSync(outHtml)).toBe(true);
      expect(readFileSync(outHtml, "utf8")).toContain("<h1>Giwa Adoption Report</h1>");

      // Invalid format, empty --out, and unwritable target path exit non-zero cleanly without stack traces.
      expect(() =>
        execFileSync(process.execPath, [cliPath, "adopt", join(tmp, "src"), "--format", "xml"], {
          cwd: ROOT,
          encoding: "utf8",
          stdio: "pipe",
        }),
      ).toThrow();
      expect(() =>
        execFileSync(
          process.execPath,
          [cliPath, "adopt", join(tmp, "src"), "--format", "md", "--out", "   "],
          { cwd: ROOT, encoding: "utf8", stdio: "pipe" },
        ),
      ).toThrow();
      expect(() =>
        execFileSync(
          process.execPath,
          [cliPath, "adopt", join(tmp, "src"), "--format", "md", "--out", join(tmp, "src")],
          { cwd: ROOT, encoding: "utf8", stdio: "pipe" },
        ),
      ).toThrow();
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { DataTablesAndListsExample } from "../src/examples/data-tables-and-lists";
import { DialogsAndConfirmationExample } from "../src/examples/dialogs-and-confirmation";
import { EmptyLoadingErrorExample } from "../src/examples/empty-loading-error";
import { FormsAndValidationExample } from "../src/examples/forms-and-validation";
import { NavigationAndAppShellExample } from "../src/examples/navigation-and-app-shell";
import { NotificationsAndToastsExample } from "../src/examples/notifications-and-toasts";
import { lintText } from "../src/lint/core/index";
import { asString, isRecord } from "../src/utils/isRecord";

const ROOT = resolve(import.meta.dirname, "..");

const V0_EXAMPLES = [
  { id: "forms-and-validation", Component: FormsAndValidationExample },
  { id: "empty-loading-error", Component: EmptyLoadingErrorExample },
  { id: "navigation-and-app-shell", Component: NavigationAndAppShellExample },
  { id: "data-tables-and-lists", Component: DataTablesAndListsExample },
  { id: "dialogs-and-confirmation", Component: DialogsAndConfirmationExample },
  { id: "notifications-and-toasts", Component: NotificationsAndToastsExample },
] as const;

describe("v0 canonical pattern examples & docs", () => {
  it.each(V0_EXAMPLES)(
    "renders $id cleanly in both en and ko locales with zero axe-core violations",
    async ({ id, Component }) => {
      for (const locale of ["en", "ko"] as const) {
        const view = render(<Component locale={locale} />);
        const results = await axe.run(view.container);
        expect(results.violations, `${id} (${locale}) axe violations`).toEqual([]);
        view.unmount();
      }
    },
  );

  it("verifies interactive state transitions and post-interaction axe-core compliance across v0 examples", async () => {
    const user = userEvent.setup();

    // 1. Forms & Validation: Resetting required inputs and submitting renders inline errors + alert summary.
    const formView = render(<FormsAndValidationExample locale="en" />);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Fix the highlighted fields");
    expect(screen.getByText("Enter a source term before saving.")).toBeInTheDocument();
    expect((await axe.run(formView.container)).violations).toEqual([]);
    formView.unmount();

    // 2. Empty / Loading / Error: Transitioning to loading (status role) & error (critical alert) in ko locale.
    const stateView = render(<EmptyLoadingErrorExample locale="ko" />);
    await user.click(screen.getByRole("button", { name: "로딩 상태" }));
    expect(
      screen.getByRole("status", { name: "대기열을 불러오는 중입니다..." }),
    ).toBeInTheDocument();
    expect((await axe.run(stateView.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "오류 상태" }));
    expect(screen.getByRole("alert")).toHaveTextContent("동기화 중단");
    expect((await axe.run(stateView.container)).violations).toEqual([]);
    stateView.unmount();

    // 3. Data Tables & Lists: Localized ko filter options, search, and selection without axe regressions.
    const tableView = render(<DataTablesAndListsExample locale="ko" />);
    await user.click(screen.getByRole("button", { name: "상태" }));
    expect(await screen.findByRole("menuitemcheckbox", { name: "운영 중" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.type(screen.getByRole("searchbox"), "Romans");
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    expect((await axe.run(tableView.container)).violations).toEqual([]);
    tableView.unmount();

    // 4. Dialogs & Confirmation: Opening alertdialog places Cancel first, Confirm shows toast.
    const dialogView = render(<DialogsAndConfirmationExample locale="en" />);
    await user.click(screen.getByRole("button", { name: "Delete sermon archive" }));
    const alertDialog = screen.getByRole("alertdialog");
    expect(within(alertDialog).getByRole("button", { name: "Cancel" })).toBe(
      document.activeElement,
    );
    await user.click(within(alertDialog).getByRole("button", { name: "Delete archive" }));
    expect(screen.getByText("Archive deleted cleanly.")).toBeInTheDocument();
    expect(await screen.findByText("Archive queued for deletion.")).toBeInTheDocument();
    dialogView.unmount();

    // 5. Notifications & Toasts: Emitting toast preserves 0 axe violations.
    const toastView = render(<NotificationsAndToastsExample locale="en" />);
    await user.click(screen.getByRole("button", { name: "Notify glossary saved" }));
    expect(await screen.findByText("Glossary updated")).toBeInTheDocument();
    expect((await axe.run(toastView.container)).violations).toEqual([]);
    toastView.unmount();
  });

  it.each(V0_EXAMPLES)(
    "produces zero Giwa lint issues for example $id and contains required 6 doc sections",
    ({ id }) => {
      const examplePath = resolve(ROOT, "src/examples", `${id}.tsx`);
      const exampleSource = readFileSync(examplePath, "utf8");
      expect(lintText(exampleSource, examplePath)).toEqual([]);

      const enDoc = readFileSync(resolve(ROOT, "docs/patterns/en", `${id}.md`), "utf8");
      for (const section of [
        "## Anatomy",
        "## Components",
        "## Microcopy",
        "## Accessibility",
        "## Responsive behavior",
        "## Do / Don't",
      ]) {
        expect(enDoc).toContain(section);
      }

      const koDoc = readFileSync(resolve(ROOT, "docs/patterns/ko", `${id}.md`), "utf8");
      for (const section of [
        "## 해부 구조",
        "## 구성 컴포넌트",
        "## 마이크로카피",
        "## 접근성",
        "## 반응형 동작",
        "## 권장 / 금지 사항",
      ]) {
        expect(koDoc).toContain(section);
      }
    },
  );

  it("keeps composite block components and giwa.css free of Giwa lint diagnostics", () => {
    const targets = [
      resolve(ROOT, "src/components/AppShell.tsx"),
      resolve(ROOT, "src/components/DataTable.tsx"),
      resolve(ROOT, "src/components/FilterBar.tsx"),
      resolve(ROOT, "src/styles/giwa.css"),
    ];
    for (const filePath of targets) {
      const source = readFileSync(filePath, "utf8");
      expect(lintText(source, filePath), `Lint issues in ${filePath}`).toEqual([]);
    }
  });

  it("supports giwa pattern (with anatomy & rules) and consumer-ready giwa scaffold for all v0 patterns", () => {
    const cliPath = resolve(ROOT, "dist/cli.mjs");
    expect(existsSync(cliPath)).toBe(true);

    const listJson = execFileSync(process.execPath, [cliPath, "pattern", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const listParsed: unknown = JSON.parse(listJson);
    expect(Array.isArray(listParsed)).toBe(true);
    if (!Array.isArray(listParsed)) return;

    const patternIds = listParsed
      .filter(isRecord)
      .map((item) => {
        expect(Array.isArray(item["anatomy"]) && item["anatomy"].length > 0).toBe(true);
        expect(Array.isArray(item["rules"]) && item["rules"].length > 0).toBe(true);
        return asString(item["id"]);
      })
      .sort();
    expect(patternIds).toEqual(V0_EXAMPLES.map((entry) => entry.id).sort());

    const koPattern = execFileSync(
      process.execPath,
      [cliPath, "pattern", "forms-and-validation", "--lang", "ko"],
      { cwd: ROOT, encoding: "utf8" },
    );
    expect(koPattern).toContain("폼과 유효성 검증");
    expect(koPattern).toContain("docs/patterns/ko/forms-and-validation.md");

    for (const entry of V0_EXAMPLES) {
      const scaffolded = execFileSync(process.execPath, [cliPath, "scaffold", entry.id], {
        cwd: ROOT,
        encoding: "utf8",
      });
      expect(scaffolded).toContain('from "@tounsoo/giwa"');
      expect(scaffolded).not.toContain('from "../index"');
      expect(lintText(scaffolded, `${entry.id}.tsx`)).toEqual([]);
    }
  });
});

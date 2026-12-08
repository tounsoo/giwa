import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { DataTablesAndListsExample } from "../src/examples/data-tables-and-lists";
import { DialogsAndConfirmationExample } from "../src/examples/dialogs-and-confirmation";
import { EmptyLoadingErrorExample } from "../src/examples/empty-loading-error";
import { FormsAndValidationExample } from "../src/examples/forms-and-validation";
import { NavigationAndAppShellExample } from "../src/examples/navigation-and-app-shell";
import { NotificationsAndToastsExample } from "../src/examples/notifications-and-toasts";
import { OnboardingExample } from "../src/examples/onboarding";
import { SearchAndFilterExample } from "../src/examples/search-and-filter";
import { SettingsExample } from "../src/examples/settings";
import { lintText } from "../src/lint/core/index";
import { asString, isRecord } from "../src/utils/isRecord";

const ROOT = resolve(import.meta.dirname, "..");

const ALL_PATTERN_EXAMPLES = [
  { id: "forms-and-validation", tier: "v0", Component: FormsAndValidationExample },
  { id: "empty-loading-error", tier: "v0", Component: EmptyLoadingErrorExample },
  { id: "navigation-and-app-shell", tier: "v0", Component: NavigationAndAppShellExample },
  { id: "data-tables-and-lists", tier: "v0", Component: DataTablesAndListsExample },
  { id: "dialogs-and-confirmation", tier: "v0", Component: DialogsAndConfirmationExample },
  { id: "notifications-and-toasts", tier: "v0", Component: NotificationsAndToastsExample },
  { id: "search-and-filter", tier: "v1", Component: SearchAndFilterExample },
  { id: "settings", tier: "v1", Component: SettingsExample },
  { id: "onboarding", tier: "v1", Component: OnboardingExample },
] as const;

describe("v0 and v1 canonical pattern examples & docs", () => {
  it.each(ALL_PATTERN_EXAMPLES)(
    "renders $id ($tier) cleanly in both en and ko locales with zero axe-core violations",
    async ({ id, Component }) => {
      for (const locale of ["en", "ko"] as const) {
        const view = render(<Component locale={locale} />);
        const results = await axe.run(view.container);
        expect(results.violations, `${id} (${locale}) axe violations`).toEqual([]);
        view.unmount();
      }
    },
  );

  it("verifies interactive state transitions and post-interaction axe-core compliance across v0 and v1 examples", async () => {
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

    // 6. Search & Filter (v1): OptionList scope exclusion, keyboard nav, FilterBar facets + Clear all, search-to-empty + axe, reset.
    const searchView = render(<SearchAndFilterExample locale="en" />);
    const glossaryOpt = screen.getByRole("option", { name: /Glossary terms/ });
    await user.click(glossaryOpt);
    expect(screen.getByText("Sanctification (성화)")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();
    glossaryOpt.focus();
    await user.keyboard("{ArrowUp}{Enter}");
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Status" }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Draft" }));
    await user.keyboard("{Escape}");
    expect(screen.getByText("Good Friday Meditation")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "nonexistent-term");
    expect(screen.getByText("No matching items")).toBeInTheDocument();
    expect((await axe.run(searchView.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Reset search and filters" }));
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    expect((await axe.run(searchView.container)).violations).toEqual([]);
    searchView.unmount();

    // 7. Settings (v1): Validation error + Reset defaults, Switch/Select, save toast, Danger Zone Escape/focus-restore + open-dialog axe.
    const settingsView = render(<SettingsExample locale="en" />);
    const nameInput = screen.getByLabelText("Workspace name");
    await user.clear(nameInput);
    await user.click(screen.getByRole("button", { name: "Save settings" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Review required settings");
    expect(screen.getByText("Workspace name cannot be empty.")).toBeInTheDocument();
    expect((await axe.run(settingsView.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Reset defaults" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    const autoPublishSwitch = screen.getByRole("switch", {
      name: "Auto-publish verified captions",
    });
    expect(autoPublishSwitch).toBeChecked();
    await user.click(autoPublishSwitch);
    expect(autoPublishSwitch).not.toBeChecked();
    await user.selectOptions(screen.getByLabelText("Default target language"), "es");
    await user.click(screen.getByRole("button", { name: "Save settings" }));
    expect(await screen.findByText("Settings saved")).toBeInTheDocument();
    const dangerTrigger = screen.getByRole("button", { name: "Reset room cache" });
    await user.click(dangerTrigger);
    const firstDangerDialog = screen.getByRole("alertdialog");
    expect(within(firstDangerDialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect((await axe.run(settingsView.container)).violations).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(dangerTrigger).toHaveFocus();
    await user.click(dangerTrigger);
    const secondDangerDialog = screen.getByRole("alertdialog");
    await user.click(within(secondDangerDialog).getByRole("button", { name: "Reset cache" }));
    expect(await screen.findByText("Room cache cleared")).toBeInTheDocument();
    expect((await axe.run(settingsView.container)).violations).toEqual([]);
    settingsView.unmount();

    // 8. Onboarding (v1): Coachmark open axe, Escape & Got it focus-restore, Steps aria-current/Back/Next progression.
    const onboardingView = render(<OnboardingExample locale="en" />);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent(
      "Connect broadcast room",
    );
    const tipButton = screen.getByRole("button", { name: "Show guided tip" });
    await user.click(tipButton);
    expect(screen.getByRole("dialog", { name: "Broadcast room tip" })).toBeVisible();
    expect((await axe.run(onboardingView.container)).violations).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Broadcast room tip" })).not.toBeInTheDocument(),
    );
    expect(tipButton).toHaveFocus();
    await user.click(tipButton);
    await user.click(screen.getByRole("button", { name: "Got it" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Broadcast room tip" })).not.toBeInTheDocument(),
    );
    expect(tipButton).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent(
      "Assign glossary profile",
    );
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent(
      "Connect broadcast room",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Complete setup" }));
    expect(screen.getByText(/Onboarding complete/)).toBeInTheDocument();
    expect((await axe.run(onboardingView.container)).violations).toEqual([]);
    onboardingView.unmount();

    // 9. Navigation & App Shell (v0): Interactive Nav route switch updates PageHeader/body and moves aria-current="page" cleanly with 0 axe violations.
    const navShellView = render(<NavigationAndAppShellExample locale="en" />);
    const glossaryLink = screen.getByRole("link", { name: "Glossary" });
    const queueLink = screen.getByRole("link", { name: "Live Queue" });
    expect(glossaryLink).toHaveAttribute("aria-current", "page");
    expect(queueLink).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 1, name: "Glossary" })).toBeInTheDocument();
    await user.click(queueLink);
    expect(queueLink).toHaveAttribute("aria-current", "page");
    expect(glossaryLink).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 1, name: "Live Queue" })).toBeInTheDocument();
    expect(
      screen.getByText("Active streams fall back cleanly when speaker audio stalls."),
    ).toBeInTheDocument();
    expect((await axe.run(navShellView.container)).violations).toEqual([]);
    await user.click(glossaryLink);
    expect(glossaryLink).toHaveAttribute("aria-current", "page");
    expect(queueLink).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 1, name: "Glossary" })).toBeInTheDocument();
    navShellView.unmount();
  });

  it.each(ALL_PATTERN_EXAMPLES)(
    "produces zero Giwa lint issues for example $id, contains zero @tounsoo/todae imports, and contains required 6 doc sections",
    ({ id }) => {
      const examplePath = resolve(ROOT, "src/examples", `${id}.tsx`);
      const exampleSource = readFileSync(examplePath, "utf8");
      expect(exampleSource).not.toContain("@tounsoo/todae");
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

  it("supports giwa pattern (with v0 & v1 tiers, anatomy, rules) and consumer-ready giwa scaffold for all 9 patterns", () => {
    const cliPath = resolve(ROOT, "dist/cli.mjs");
    expect(existsSync(cliPath)).toBe(true);

    const listJson = execFileSync(process.execPath, [cliPath, "pattern", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const listParsed: unknown = JSON.parse(listJson);
    expect(Array.isArray(listParsed)).toBe(true);
    if (!Array.isArray(listParsed)) return;

    const tierById = new Map<string, string>();
    const patternIds = listParsed
      .filter(isRecord)
      .map((item) => {
        expect(Array.isArray(item["anatomy"]) && item["anatomy"].length > 0).toBe(true);
        expect(Array.isArray(item["rules"]) && item["rules"].length > 0).toBe(true);
        const id = asString(item["id"]);
        tierById.set(id, asString(item["tier"]));
        return id;
      })
      .sort();
    expect(patternIds).toEqual(ALL_PATTERN_EXAMPLES.map((entry) => entry.id).sort());
    for (const entry of ALL_PATTERN_EXAMPLES) {
      expect(tierById.get(entry.id)).toBe(entry.tier);
    }

    const koPattern = execFileSync(
      process.execPath,
      [cliPath, "pattern", "forms-and-validation", "--lang", "ko"],
      { cwd: ROOT, encoding: "utf8" },
    );
    expect(koPattern).toContain("폼과 유효성 검증");
    expect(koPattern).toContain("docs/patterns/ko/forms-and-validation.md");

    for (const entry of ALL_PATTERN_EXAMPLES) {
      const scaffolded = execFileSync(process.execPath, [cliPath, "scaffold", entry.id], {
        cwd: ROOT,
        encoding: "utf8",
      });
      expect(scaffolded).toContain('from "@tounsoo/giwa"');
      expect(scaffolded).not.toContain('from "../index"');
      expect(scaffolded).not.toContain("@tounsoo/todae");
      expect(lintText(scaffolded, `${entry.id}.tsx`)).toEqual([]);
    }
  });
});

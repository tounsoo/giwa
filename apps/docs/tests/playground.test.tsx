import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it, vi } from "vite-plus/test";
import { ExampleShowcase } from "../src/components/ExampleShowcase";
import { ThemePlayground } from "../src/components/ThemePlayground";
import type { ExampleEntry } from "../src/lib/exampleRegistry";

const SAMPLE_EXAMPLES: readonly ExampleEntry[] = [
  {
    id: "forms-and-validation",
    tier: "v0",
    title: { en: "Forms & Validation", ko: "폼과 유효성 검증" },
    summary: "Structured form validation flow.",
    filePath: "src/examples/forms-and-validation.tsx",
    code: 'import { Button } from "@tounsoo/giwa";',
  },
  {
    id: "dialogs-and-confirmation",
    tier: "v0",
    title: { en: "Dialogs & Confirmation", ko: "대화상자와 확인 흐름" },
    summary: "Destructive confirm dialog flow.",
    filePath: "src/examples/dialogs-and-confirmation.tsx",
    code: 'import { ConfirmDialog } from "@tounsoo/giwa";',
  },
];

describe("ThemePlayground & ExampleShowcase UI", () => {
  it("switches presets, updates tokens, switches export tabs, copies with live status, and passes axe-core", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const view = render(<ThemePlayground locale="en" appearance="light" />);
    expect(screen.getByText(/Light APCA Lc/i)).toBeInTheDocument();
    expect(screen.getByText(/Dark APCA Lc/i)).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    const exportCode = screen.getByTestId("playground-export-code");
    expect(exportCode.textContent).toContain("162");
    await user.click(screen.getByRole("button", { name: /Ceramic Indigo/i }));
    expect(exportCode.textContent).toContain("258");

    await user.click(screen.getByRole("button", { name: /^Expressive$/i }));
    const liveStage = screen.getByTestId("playground-live-stage");
    expect(liveStage.querySelector('[data-motion="expressive"]')).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Test Dialog Spring/i }));
    expect(screen.getByRole("dialog", { name: /Motion Preset Dialog/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Done$/i }));

    await user.click(screen.getByRole("tab", { name: /CSS \(--giwa-\*\)/i }));
    await waitFor(() => {
      expect(screen.getByTestId("playground-export-code").textContent).toContain(
        "--giwa-brand-accent:",
      );
      expect(screen.getByTestId("playground-export-code").textContent).toContain(
        "--giwa-radius-md:",
      );
    });

    const copyBtn = screen.getByRole("button", { name: /Copy token export/i });
    await user.click(copyBtn);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(copyBtn).not.toBeDisabled();
    await waitFor(() => {
      const statusId = copyBtn.getAttribute("aria-describedby");
      expect(statusId).toBeTruthy();
      const statusEl = statusId ? document.getElementById(statusId) : null;
      expect(statusEl?.getAttribute("role")).toBe("status");
      expect(statusEl?.textContent ?? "").toMatch(/Copied/i);
    });

    await user.click(screen.getByRole("button", { name: /Reset tokens/i }));
    expect(liveStage.querySelector('[data-motion="standard"]')).toBeTruthy();
    expect((await axe.run(view.container)).violations).toEqual([]);
  }, 15_000);

  it("renders runnable examples inline cleanly and switches examples and KO locale with zero axe violations", async () => {
    const user = userEvent.setup();
    const view = render(
      <ExampleShowcase examples={SAMPLE_EXAMPLES} locale="en" appearance="light" inline />,
    );

    expect(screen.getByRole("heading", { name: "Glossary Entry" })).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: /Dialogs & Confirmation/i }));
    expect(screen.getByRole("heading", { name: "Workspace Danger Zone" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /한국어 \(KO\)/i }));
    expect(screen.getByRole("heading", { name: "작업공간 위험 작업" })).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });
});

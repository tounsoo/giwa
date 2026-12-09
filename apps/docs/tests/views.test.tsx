import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

let mockPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

import NotFoundPage from "../src/app/not-found";
import { ComponentBrowser } from "../src/components/ComponentBrowser";
import { ComponentDocView } from "../src/components/ComponentDocView";
import { DocsShell } from "../src/components/DocsShell";
import { OverviewPageView } from "../src/components/OverviewPageView";
import { PatternDocView } from "../src/components/PatternDocView";
import { PreviewFrame } from "../src/components/PreviewFrame";

afterEach(() => {
  mockPathname = "/";
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  vi.restoreAllMocks();
});

describe("Docs views, accessibility, and PreviewFrame runtime", () => {
  it("renders ComponentDocView inside DocsShell with single h1, rule badges, required props, and 0 axe violations", async () => {
    mockPathname = "/components/IconButton/";
    const view = render(
      <DocsShell>
        <ComponentDocView
          name="IconButton"
          category="action"
          summary="Icon-only button requiring aria-label."
          rules={["giwa/icon-button-label"]}
          requiredProps={["aria-label", "icon"]}
          docHtml="<h2>Usage</h2><p>Provide aria-label.</p>"
        />
      </DocsShell>,
    );

    expect(view.container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByText("giwa/icon-button-label")).toBeInTheDocument();
    expect(screen.getByText("aria-label, icon")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Components (61)" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("renders PatternDocView inside DocsShell with single h1 and h3 headings under card h2 and 0 axe violations", async () => {
    mockPathname = "/patterns/forms-and-validation";
    const view = render(
      <DocsShell>
        <PatternDocView
          tier="v0"
          title={{ en: "Forms & Validation", ko: "폼과 유효성 검증" }}
          summary="Structured form validation flow."
          components={["FormField", "FormActions"]}
          rules={["giwa/single-primary-action"]}
          enHtml="<h3>Anatomy</h3><p>Use FormField inside Form.</p>"
          koHtml="<h3>구조</h3><p>FormField를 사용하세요.</p>"
          example={{
            id: "forms-and-validation",
            tier: "v0",
            title: { en: "Forms & Validation", ko: "폼과 유효성 검증" },
            summary: "Structured form validation flow.",
            filePath: "src/examples/forms-and-validation.tsx",
            code: 'import { Button } from "@tounsoo/giwa";',
          }}
        />
      </DocsShell>,
    );

    expect(view.container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "Anatomy" })).toBeInTheDocument();
    expect((await axe.run(view.container, { iframes: false })).violations).toEqual([]);
  });

  it("renders ComponentBrowser with aria-pressed states and OverviewPageView with localized KO controls", async () => {
    const user = userEvent.setup();
    const view = render(
      <DocsShell>
        <OverviewPageView
          stats={{
            version: "0.0.1",
            todaeVersion: "0.13.0",
            componentCount: 61,
            patternCount: 9,
            ruleCount: 8,
            tokenCount: 1418,
          }}
        />
        <ComponentBrowser
          components={[
            { name: "Button", category: "action", summary: "Standard action trigger." },
            { name: "TextInput", category: "form", summary: "Single-line text input." },
          ]}
        />
      </DocsShell>,
    );

    const allButton = screen.getByRole("button", { name: /^All \(2\)$/ });
    const actionButton = screen.getByRole("button", { name: /^action \(1\)$/ });
    expect(allButton).toHaveAttribute("aria-pressed", "true");
    expect(actionButton).toHaveAttribute("aria-pressed", "false");

    await user.click(actionButton);
    expect(actionButton).toHaveAttribute("aria-pressed", "true");
    expect(allButton).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: /한국어 \(KO\)/ }));
    expect(screen.getByRole("button", { name: /설치 명령 복사/ })).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("renders NotFoundPage cleanly with 1 h1 and 0 axe violations", async () => {
    const view = render(<NotFoundPage />);
    expect(view.container.querySelectorAll("h1")).toHaveLength(1);
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("applies query-param appearance over localStorage in PreviewFrame and enforces parent source/origin on postMessage", async () => {
    window.localStorage.setItem("giwa-docs-appearance", "light");
    window.history.replaceState(
      {},
      "",
      "/preview/dialogs-and-confirmation?appearance=dark&locale=ko",
    );
    const mockParent = window;

    const view = render(<PreviewFrame id="dialogs-and-confirmation" />);

    await waitFor(() => {
      const providers = view.container.querySelectorAll("[data-appearance]");
      expect(providers.length).toBeGreaterThanOrEqual(2);
      for (const el of providers) {
        expect(el.getAttribute("data-appearance")).toBe("dark");
      }
    });

    window.dispatchEvent(
      new MessageEvent("message", {
        origin: "https://untrusted.example",
        source: mockParent,
        data: { type: "giwa-preview-sync", locale: "en", appearance: "light" },
      }),
    );
    expect(view.container.querySelector("[data-appearance]")?.getAttribute("data-appearance")).toBe(
      "dark",
    );

    window.dispatchEvent(
      new MessageEvent("message", {
        origin: window.location.origin,
        source: mockParent,
        data: { type: "giwa-preview-sync", locale: "en", appearance: "light" },
      }),
    );

    await waitFor(() => {
      const providers = view.container.querySelectorAll("[data-appearance]");
      for (const el of providers) {
        expect(el.getAttribute("data-appearance")).toBe("light");
      }
    });
    expect((await axe.run(view.container)).violations).toEqual([]);
  });
});

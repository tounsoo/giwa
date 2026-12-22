import { render, screen } from "@testing-library/react";
import { DEFAULT_STRINGS, useAppearance, useDensity, useMotion, useStrings } from "@tounsoo/todae";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { GiwaProvider, TODAE_EN_STRINGS, TODAE_KO_STRINGS, useGiwa } from "../src/index";

function Probe() {
  const appearance = useAppearance();
  const density = useDensity();
  const motion = useMotion();
  const todaeStrings = useStrings();
  const giwa = useGiwa();

  return (
    <div>
      <span data-testid="appearance">{appearance}</span>
      <span data-testid="density">{density}</span>
      <span data-testid="motion">{motion}</span>
      <span data-testid="locale">{giwa.locale}</span>
      <span data-testid="todae-close">{todaeStrings.close}</span>
      <span data-testid="giwa-cancel">{giwa.strings.cancel}</span>
      <span data-testid="giwa-status-live">{giwa.strings.statusLabels.live}</span>
    </div>
  );
}

describe("GiwaProvider", () => {
  it("provides default English locale, comfortable density, standard motion, and system appearance", async () => {
    const { container } = render(
      <GiwaProvider>
        <main>
          <Probe />
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByTestId("density")).toHaveTextContent("comfortable");
    expect(screen.getByTestId("motion")).toHaveTextContent("standard");
    expect(screen.getByTestId("locale")).toHaveTextContent("en");
    expect(screen.getByTestId("todae-close")).toHaveTextContent("Close");
    expect(screen.getByTestId("giwa-cancel")).toHaveTextContent("Cancel");
    expect(screen.getByTestId("giwa-status-live")).toHaveTextContent("Live");

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("switches Todae and Giwa strings to Korean when locale='ko', including nested switching back to 'en'", async () => {
    const { container } = render(
      <GiwaProvider appearance="dark" density="compact" motion="snappy" locale="ko">
        <main>
          <Probe />
          <GiwaProvider locale="en">
            <span data-testid="nested-en-wrapper">
              <InnerLocaleProbe />
            </span>
          </GiwaProvider>
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByTestId("appearance")).toHaveTextContent("dark");
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
    expect(screen.getByTestId("motion")).toHaveTextContent("snappy");
    expect(screen.getByTestId("locale")).toHaveTextContent("ko");
    expect(screen.getByTestId("todae-close")).toHaveTextContent("닫기");
    expect(screen.getByTestId("giwa-cancel")).toHaveTextContent("취소");
    expect(screen.getByTestId("giwa-status-live")).toHaveTextContent("운영 중");
    expect(screen.getByTestId("nested-todae-close")).toHaveTextContent("Close");
    expect(screen.getByTestId("nested-giwa-cancel")).toHaveTextContent("Cancel");

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("passes THEME_OVERRIDE_TYPES to ThemeProvider so Giwa token overrides emit CSS custom properties", () => {
    const { container } = render(
      <GiwaProvider
        overrides={{
          "giwa.layout.page": { value: 3, unit: "rem" },
          "giwa.radius.lg": { value: 1.25, unit: "rem" },
          "giwa.brand.accent": { colorSpace: "oklch", components: [0.45, 0.14, 258] },
          "giwa.shadow.raised": [
            {
              color: { colorSpace: "oklch", components: [0.2, 0.015, 258], alpha: 0.08 },
              offsetX: { value: 0, unit: "px" },
              offsetY: { value: 0, unit: "px" },
              blur: { value: 0, unit: "px" },
              spread: { value: 1, unit: "px" },
            },
            {
              color: { colorSpace: "oklch", components: [0.2, 0.015, 258], alpha: 0.09 },
              offsetX: { value: 0, unit: "px" },
              offsetY: { value: 4, unit: "px" },
              blur: { value: 12, unit: "px" },
              spread: { value: -2, unit: "px" },
            },
          ],
        }}
      >
        <span>Themed</span>
      </GiwaProvider>,
    );

    const themedEl = container.querySelector("[data-appearance]");
    expect(themedEl).not.toBeNull();
    expect(themedEl?.getAttribute("style")).toContain("--_todae-giwa-layout-page: 3rem");
    expect(themedEl?.getAttribute("style")).toContain("--_todae-giwa-radius-lg: 1.25rem");
    expect(themedEl?.getAttribute("style")).toContain(
      "--_todae-giwa-brand-accent: oklch(0.45 0.14 258)",
    );
    expect(themedEl?.getAttribute("style")).toContain("--_todae-giwa-shadow-raised:");
  });

  it("uses @tounsoo/todae DEFAULT_STRINGS for English and preserves full Korean key parity", () => {
    expect(TODAE_EN_STRINGS).toBe(DEFAULT_STRINGS);
    expect(Object.keys(TODAE_KO_STRINGS).sort()).toEqual(Object.keys(DEFAULT_STRINGS).sort());
  });
});

function InnerLocaleProbe() {
  const todaeStrings = useStrings();
  const giwa = useGiwa();
  return (
    <>
      <span data-testid="nested-todae-close">{todaeStrings.close}</span>
      <span data-testid="nested-giwa-cancel">{giwa.strings.cancel}</span>
    </>
  );
}

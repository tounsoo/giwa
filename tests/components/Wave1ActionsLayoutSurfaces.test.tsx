import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  Button,
  ButtonGroup,
  Card,
  GiwaProvider,
  Grid,
  Link,
  ScrollArea,
  Separator,
  Stack,
} from "../../src/index";

describe("Wave 1 Actions, Layout & Surfaces", () => {
  it("Button applies type='button' and variant='secondary' defaults, icons, loading behavior, render prop, ref forwarding, and passes axe", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onLoadingClick = vi.fn();
    const buttonRef = createRef<HTMLButtonElement>();

    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Button
            ref={buttonRef}
            icon={<span data-testid="end-icon">→</span>}
            iconPosition="end"
            onClick={onClick}
          >
            Continue
          </Button>
          <Button variant="primary" loading icon={<span>★</span>} onClick={onLoadingClick}>
            Submitting
          </Button>
          <Button render={(renderProps) => <a {...renderProps} href="/docs" />} variant="ghost">
            Docs button
          </Button>
        </main>
      </GiwaProvider>,
    );

    const continueBtn = screen.getByRole("button", { name: /Continue/ });
    expect(buttonRef.current).toBe(continueBtn);
    expect(continueBtn).toHaveAttribute("type", "button");
    expect(continueBtn).toHaveAttribute("data-button-variant", "secondary");
    expect(continueBtn).toHaveClass("giwa-button");
    const endIcon = screen.getByTestId("end-icon");
    const btnText = continueBtn.textContent ?? "";
    expect(btnText.indexOf("Continue")).toBeLessThan(btnText.indexOf(endIcon.textContent ?? ""));
    await user.click(continueBtn);
    expect(onClick).toHaveBeenCalledTimes(1);

    const loadingBtn = screen.getByRole("button", { name: /Submitting/ });
    expect(loadingBtn).toHaveAttribute("aria-busy", "true");
    expect(loadingBtn).toHaveAttribute("aria-disabled", "true");
    expect(loadingBtn).not.toBeDisabled();
    expect(loadingBtn.querySelector("span")?.textContent).not.toBe("★");
    loadingBtn.focus();
    expect(document.activeElement).toBe(loadingBtn);
    await user.click(loadingBtn);
    expect(onLoadingClick).not.toHaveBeenCalled();

    const anchorBtn = screen.getByRole("link", { name: "Docs button" });
    expect(anchorBtn.tagName).toBe("A");
    expect(anchorBtn).toHaveClass("giwa-button");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("ButtonGroup forwards refs and renders grouped buttons with 0 axe violations", async () => {
    const groupRef = createRef<HTMLDivElement>();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <ButtonGroup ref={groupRef}>
            <Button>Day</Button>
            <Button>Week</Button>
          </ButtonGroup>
        </main>
      </GiwaProvider>,
    );

    expect(groupRef.current).toBeInstanceOf(HTMLDivElement);
    expect(groupRef.current).toHaveClass("giwa-button-group");
    expect(screen.getByRole("button", { name: "Day" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Week" })).toBeInTheDocument();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Link handles internal vs external rel merging, custom target preservation, render prop, ref forwarding, and 0 axe violations", async () => {
    const linkRef = createRef<HTMLAnchorElement>();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Link ref={linkRef} href="/internal">
            Internal
          </Link>
          <Link href="https://giwa.omsoo.design" external rel="nofollow noopener">
            External
          </Link>
          <Link href="https://example.com" external target="_self">
            Same tab external
          </Link>
        </main>
      </GiwaProvider>,
    );

    expect(linkRef.current).toBeInstanceOf(HTMLAnchorElement);
    expect(linkRef.current).toHaveClass("giwa-link");
    expect(linkRef.current).not.toHaveAttribute("target");

    const extLink = screen.getByRole("link", { name: "External" });
    expect(extLink).toHaveAttribute("target", "_blank");
    const relTokens = (extLink.getAttribute("rel") ?? "").split(/\s+/);
    expect(relTokens).toContain("nofollow");
    expect(relTokens).toContain("noopener");
    expect(relTokens).toContain("noreferrer");
    expect(relTokens.filter((token) => token === "noopener")).toHaveLength(1);

    const sameTabLink = screen.getByRole("link", { name: "Same tab external" });
    expect(sameTabLink).toHaveAttribute("target", "_self");
    expect(sameTabLink).toHaveAttribute("rel", "noopener noreferrer");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Stack and Grid support Giwa semantic layout gaps, polymorphic elements, refs, and 0 axe violations", async () => {
    const stackRef = createRef<HTMLUListElement>();
    const gridRef = createRef<HTMLDivElement>();

    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Stack gap="normal" data-testid="default-stack">
            <span>First</span>
            <span>Second</span>
          </Stack>
          <Stack as="ul" ref={stackRef} direction="row" gap="section" data-testid="role-stack">
            <li>Alpha</li>
            <li>Beta</li>
          </Stack>
          <Grid ref={gridRef} minItemSize="12rem" gap="card" data-testid="card-grid">
            <div>Cell 1</div>
            <div>Cell 2</div>
          </Grid>
        </main>
      </GiwaProvider>,
    );

    const defaultStack = screen.getByTestId("default-stack");
    expect(defaultStack).toHaveClass("giwa-stack");
    expect(defaultStack).not.toHaveAttribute("data-giwa-gap");

    const roleStack = screen.getByTestId("role-stack");
    expect(stackRef.current).toBe(roleStack);
    expect(roleStack.tagName).toBe("UL");
    expect(roleStack).toHaveAttribute("data-giwa-gap", "section");

    const gridEl = screen.getByTestId("card-grid");
    expect(gridRef.current).toBe(gridEl);
    expect(gridEl).toHaveClass("giwa-grid");
    expect(gridEl).toHaveAttribute("data-giwa-gap", "card");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Card renders header, falsy-safe slots, 0 values, custom header override, flush padding, ref forwarding, and 0 axe violations", async () => {
    const cardRef = createRef<HTMLDivElement>();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Card
            ref={cardRef}
            title="Glossary Health"
            titleAs="h3"
            description="Daily automated verification"
            headerActions={<Button>Refresh</Button>}
            footer={0}
          >
            <p>98% pass rate</p>
          </Card>
          <Card header={<h3>Custom Header</h3>} padding="none" description={false} footer={false}>
            <div data-testid="flush-child">Edge to edge</div>
          </Card>
        </main>
      </GiwaProvider>,
    );

    expect(cardRef.current).toBeInstanceOf(HTMLDivElement);
    expect(cardRef.current).toHaveClass("giwa-card");
    expect(screen.getByRole("heading", { level: 3, name: "Glossary Health" })).toBeInTheDocument();
    expect(screen.getByText("Daily automated verification")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 3, name: "Custom Header" })).toBeInTheDocument();
    const flushChild = screen.getByTestId("flush-child");
    expect(flushChild.parentElement).toHaveClass("giwa-card__body--flush");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Separator and ScrollArea handle decorative mode, axis default, focusable overflow, refs, and 0 axe violations", async () => {
    const sepRef = createRef<HTMLHRElement>();
    const scrollRef = createRef<HTMLDivElement>();

    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Separator ref={sepRef} />
          <Separator decorative data-testid="decorative-sep" />
          <ScrollArea
            ref={scrollRef}
            focusable
            aria-label="Activity log"
            data-testid="scroll-region"
          >
            <p>Scrollable log output</p>
          </ScrollArea>
        </main>
      </GiwaProvider>,
    );

    expect(sepRef.current).toBeInstanceOf(HTMLHRElement);
    expect(sepRef.current).toHaveClass("giwa-separator");
    expect(sepRef.current).not.toHaveAttribute("aria-hidden");

    const decSep = screen.getByTestId("decorative-sep");
    expect(decSep).toHaveAttribute("aria-hidden", "true");

    const scrollEl = screen.getByTestId("scroll-region");
    expect(scrollRef.current).toBe(scrollEl);
    expect(scrollEl).toHaveClass("giwa-scroll-area");
    expect(scrollEl).toHaveAttribute("aria-label", "Activity log");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});

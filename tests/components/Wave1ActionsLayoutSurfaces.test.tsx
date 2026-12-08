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
  it("Button applies type='button' and variant='secondary' defaults, direct label wrapping, loading suppression (click/keyboard/submit), render callback, ref forwarding, and passes axe", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onLoadingClick = vi.fn();
    const onFormSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
    });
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
          <form onSubmit={onFormSubmit}>
            <Button
              type="submit"
              variant="primary"
              loading
              icon={<span>★</span>}
              onClick={onLoadingClick}
            >
              Submitting
            </Button>
          </form>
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
    // Ensure Button passes children directly without React.Fragment so Todae wraps the label string.
    expect(
      Array.from(continueBtn.querySelectorAll("span")).some(
        (span) => span.className.includes("todae_label_") && span.textContent === "Continue",
      ),
    ).toBe(true);
    const endIcon = screen.getByTestId("end-icon");
    const btnText = continueBtn.textContent ?? "";
    expect(btnText.indexOf("Continue")).toBeLessThan(btnText.indexOf(endIcon.textContent ?? ""));
    await user.click(continueBtn);
    expect(onClick).toHaveBeenCalledTimes(1);

    const loadingBtn = screen.getByRole("button", { name: /Submitting/ });
    expect(loadingBtn).toHaveAttribute("aria-busy", "true");
    expect(loadingBtn).toHaveAttribute("aria-disabled", "true");
    expect(loadingBtn).not.toBeDisabled();
    expect(loadingBtn.querySelector("progress, [role='progressbar']")).not.toBeNull();
    expect(loadingBtn.textContent).not.toContain("★");
    loadingBtn.focus();
    expect(document.activeElement).toBe(loadingBtn);
    await user.click(loadingBtn);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onLoadingClick).not.toHaveBeenCalled();
    expect(onFormSubmit).not.toHaveBeenCalled();

    const anchorBtn = screen.getByRole("link", { name: "Docs button" });
    expect(anchorBtn.tagName).toBe("A");
    expect(anchorBtn).toHaveClass("giwa-button");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("ButtonGroup forwards refs, accessible label, and renders grouped buttons with 0 axe violations", async () => {
    const groupRef = createRef<HTMLDivElement>();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <ButtonGroup ref={groupRef} aria-label="Time range">
            <Button>Day</Button>
            <Button>Week</Button>
          </ButtonGroup>
        </main>
      </GiwaProvider>,
    );

    const group = screen.getByRole("group", { name: "Time range" });
    expect(groupRef.current).toBe(group);
    expect(group).toHaveClass("giwa-button-group");
    expect(screen.getByRole("button", { name: "Day" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Week" })).toBeInTheDocument();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Link handles internal vs external case-insensitive rel merging, custom target preservation, render callback, ref forwarding, and 0 axe violations", async () => {
    const linkRef = createRef<HTMLAnchorElement>();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Link ref={linkRef} href="/internal">
            Internal
          </Link>
          <Link href="https://giwa.omsoo.design" external rel="nofollow NOOPENER">
            External
          </Link>
          <Link href="https://example.com" external target="_self">
            Same tab external
          </Link>
          <Link href="/custom" render={(linkProps) => <a {...linkProps} data-router-link="true" />}>
            Router link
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
    const lowerTokens = relTokens.map((t) => t.toLowerCase());
    expect(lowerTokens).toContain("nofollow");
    expect(lowerTokens).toContain("noopener");
    expect(lowerTokens).toContain("noreferrer");
    expect(lowerTokens.filter((token) => token === "noopener")).toHaveLength(1);

    const sameTabLink = screen.getByRole("link", { name: "Same tab external" });
    expect(sameTabLink).toHaveAttribute("target", "_self");
    expect(sameTabLink).toHaveAttribute("rel", "noopener noreferrer");

    const routerLink = screen.getByRole("link", { name: "Router link" });
    expect(routerLink).toHaveAttribute("data-router-link", "true");
    expect(routerLink).toHaveAttribute("href", "/custom");
    expect(routerLink).toHaveClass("giwa-link");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Stack and Grid support Giwa semantic layout gaps, columns vs minItemSize, polymorphic elements, refs, and 0 axe violations", async () => {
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
          <Grid columns={3} gap="inline" data-testid="fixed-grid">
            <div>Col 1</div>
            <div>Col 2</div>
            <div>Col 3</div>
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

    const fixedGrid = screen.getByTestId("fixed-grid");
    expect(fixedGrid).toHaveClass("giwa-grid");
    expect(fixedGrid).toHaveAttribute("data-giwa-gap", "inline");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("Card renders header, falsy-safe slot omission, 0 values, actions-only header, custom header override, flush root padding + body class, ref forwarding, and 0 axe violations", async () => {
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
          <Card
            data-testid="flush-card"
            title="Flush with Header"
            padding="none"
            description={false}
            footer="Updated"
          >
            <div data-testid="flush-child">Edge to edge</div>
          </Card>
          <Card data-testid="actions-only-card" headerActions={<Button>Export</Button>}>
            <p>Actions only</p>
          </Card>
          <Card data-testid="custom-header-card" header={<h3>Custom Header</h3>}>
            <p>Custom header body</p>
          </Card>
          <Card
            data-testid="omitted-slots-card"
            title={false}
            description=""
            headerActions={null}
            footer="   "
          >
            <p>Body only</p>
          </Card>
        </main>
      </GiwaProvider>,
    );

    expect(cardRef.current).toBeInstanceOf(HTMLDivElement);
    expect(cardRef.current).toHaveClass("giwa-card");
    expect(cardRef.current).not.toHaveAttribute("data-giwa-padding");
    expect(screen.getByRole("heading", { level: 3, name: "Glossary Health" })).toBeInTheDocument();
    expect(screen.getByText("Daily automated verification")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();

    const flushCard = screen.getByTestId("flush-card");
    expect(flushCard).toHaveAttribute("data-giwa-padding", "none");
    expect(flushCard.querySelector(".giwa-card__header")).not.toBeNull();
    expect(flushCard.querySelector(".giwa-card__footer")).not.toBeNull();
    const flushChild = screen.getByTestId("flush-child");
    expect(flushChild.parentElement).toHaveClass("giwa-card__body--flush");
    expect(flushChild.parentElement?.className).toContain("todae_body_");

    const actionsOnlyCard = screen.getByTestId("actions-only-card");
    expect(actionsOnlyCard.querySelector(".giwa-card__header-text")).toBeNull();
    expect(actionsOnlyCard.querySelector(".giwa-card__header-actions")).not.toBeNull();

    const customHeaderCard = screen.getByTestId("custom-header-card");
    const customHeaderHeading = screen.getByRole("heading", { level: 3, name: "Custom Header" });
    expect(customHeaderCard.querySelector(".giwa-card__header")).toContainElement(
      customHeaderHeading,
    );
    expect(customHeaderCard.querySelector(".giwa-card__header-text")).toBeNull();

    const omittedSlotsCard = screen.getByTestId("omitted-slots-card");
    expect(omittedSlotsCard.querySelector(".giwa-card__header")).toBeNull();
    expect(omittedSlotsCard.querySelector(".giwa-card__footer")).toBeNull();
    expect(omittedSlotsCard.children).toHaveLength(1);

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
            arrows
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

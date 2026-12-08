import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  Accordion,
  ActionMenu,
  Banner,
  Button,
  ErrorState,
  GiwaProvider,
  LoadingState,
} from "../../src/index";

describe("Feedback, disclosure & menu components (Banner, LoadingState, ErrorState, Accordion, ActionMenu)", () => {
  it("renders Banner tones, actions, ref forwarding, and bilingual dismiss button with 0 axe violations", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const bannerRef = createRef<HTMLDivElement>();

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <Banner
            ref={bannerRef}
            tone="warning"
            title="Storage at 85%"
            description="Archive old transcripts to keep headroom."
            action={<Button.Root variant="secondary">Review usage</Button.Root>}
            dismissible
            onDismiss={onDismiss}
          />
        </main>
      </GiwaProvider>,
    );

    expect(bannerRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("Storage at 85%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review usage" })).toBeInTheDocument();
    const dismissBtn = screen.getByRole("button", { name: "Dismiss" });
    expect((await axe.run(container)).violations).toHaveLength(0);

    await user.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Storage at 85%")).not.toBeInTheDocument();

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <Banner key="ko-banner" tone="info" title="점검 예정 안내" dismissible />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "닫기" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders LoadingState in skeleton, spinner, and dots variants across en and ko with 0 axe violations", async () => {
    const statusRef = createRef<HTMLDivElement>();
    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <LoadingState ref={statusRef} variant="skeleton" lines={4} />
          <LoadingState variant="spinner" inline label="Syncing glossary" />
          <LoadingState variant="dots" />
        </main>
      </GiwaProvider>,
    );

    expect(statusRef.current).toHaveAttribute("role", "status");
    expect(container.querySelectorAll(".giwa-loading-state__line")).toHaveLength(4);
    expect(screen.getByRole("progressbar", { name: "Syncing glossary" })).toBeInTheDocument();
    expect(screen.getAllByRole("status").length).toBeGreaterThanOrEqual(3);
    expect((await axe.run(container)).violations).toHaveLength(0);

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <LoadingState variant="dots" />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "불러오는 중…" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders ErrorState with default bilingual heading/retry, errorCode, secondaryAction, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const errorRef = createRef<HTMLDivElement>();

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <ErrorState
            ref={errorRef}
            description="Could not reach the glossaries API."
            errorCode="ERR_504"
            onRetry={onRetry}
            secondaryAction={<Button.Root variant="ghost">View logs</Button.Root>}
          />
        </main>
      </GiwaProvider>,
    );

    expect(errorRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("ERR_504")).toBeInTheDocument();
    const retryBtn = screen.getByRole("button", { name: "Try again" });
    await user.click(retryBtn);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect((await axe.run(container)).violations).toHaveLength(0);

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <ErrorState description="서버와 연결할 수 없습니다." onRetry={onRetry} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByText("문제가 발생했습니다")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다시 시도" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("supports Accordion single/multiple/controlled modes, keyboard Enter/Space, and disabled items with 0 axe violations", async () => {
    const user = userEvent.setup();
    const onControlledChange = vi.fn();

    function AccordionHarness() {
      const [controlled, setControlled] = useState<string[]>(["first"]);
      return (
        <main>
          <Accordion
            type="single"
            defaultValue={["a"]}
            items={[
              { id: "a", title: "Section A", content: <p>Panel A</p> },
              { id: "b", title: "Section B", content: <p>Panel B</p> },
              { id: "c", title: "Disabled C", content: <p>Panel C</p>, disabled: true },
            ]}
          />
          <Accordion
            type="multiple"
            collapsible={false}
            value={controlled}
            onValueChange={(next) => {
              onControlledChange(next);
              setControlled(next);
            }}
            items={[
              { id: "first", title: "Ctrl 1", content: <p>Body 1</p> },
              { id: "second", title: "Ctrl 2", content: <p>Body 2</p> },
            ]}
          />
        </main>
      );
    }

    const { container } = render(
      <GiwaProvider locale="en">
        <AccordionHarness />
      </GiwaProvider>,
    );

    const summaryA = screen.getByText("Section A");
    const summaryB = screen.getByText("Section B");
    const summaryC = screen.getByText("Disabled C");
    expect(summaryA.closest("details")).toHaveAttribute("open");
    expect(summaryB.closest("details")).not.toHaveAttribute("open");

    await user.click(summaryB);
    expect(summaryB.closest("details")).toHaveAttribute("open");
    expect(summaryA.closest("details")).not.toHaveAttribute("open");

    // Disabled item does not open
    await user.click(summaryC);
    expect(summaryC.closest("details")).not.toHaveAttribute("open");

    // Keyboard toggle via Enter and Space
    summaryA.focus();
    await user.keyboard("{Enter}");
    expect(summaryA.closest("details")).toHaveAttribute("open");
    await user.keyboard(" ");
    expect(summaryA.closest("details")).not.toHaveAttribute("open");

    // Multiple mode keeps existing open item when toggling second
    await user.click(screen.getByText("Ctrl 2"));
    expect(onControlledChange).toHaveBeenCalledWith(["first", "second"]);

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders ActionMenu with bilingual icon trigger, groups, shortcuts, critical tone, and 0 axe violations when open", async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <ActionMenu
            items={[
              {
                type: "group",
                id: "edit-group",
                label: "Manage",
                items: [
                  {
                    id: "duplicate",
                    label: "Duplicate",
                    shortcut: "⌘D",
                    onSelect: onDuplicate,
                  },
                ],
              },
              { type: "separator", id: "sep-1" },
              {
                id: "delete",
                label: "Delete glossary",
                tone: "critical",
                onSelect: onDelete,
              },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    const trigger = screen.getByRole("button", { name: "More actions" });
    expect((await axe.run(container)).violations).toHaveLength(0);

    await user.click(trigger);
    const menu = screen.getByRole("menu", { name: "More actions" });
    expect(menu).toBeInTheDocument();
    expect(within(menu).getByRole("group", { name: "Manage" })).toBeInTheDocument();
    expect(within(menu).getByText("⌘D")).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Delete glossary" })).toHaveAttribute(
      "data-giwa-tone",
      "critical",
    );

    expect((await axe.run(container)).violations).toHaveLength(0);

    await user.click(within(menu).getByRole("menuitem", { name: /Duplicate/ }));
    expect(onDuplicate).toHaveBeenCalledTimes(1);

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <ActionMenu trigger="작업" items={[{ id: "run", label: "실행", onSelect: vi.fn() }]} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "작업" })).toBeInTheDocument();
    rerender(
      <GiwaProvider locale="ko">
        <main>
          <ActionMenu items={[{ id: "run", label: "실행", onSelect: vi.fn() }]} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "추가 작업" })).toBeInTheDocument();
  });
});

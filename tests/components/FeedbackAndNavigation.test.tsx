import { fireEvent, render, screen, within } from "@testing-library/react";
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
  it("renders Banner tones, actions, falsy slot immunity, keyboard dismiss, ref forwarding, and bilingual dismiss with 0 axe violations", async () => {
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
            icon={<span aria-hidden="true">!</span>}
            description="Archive old transcripts to keep headroom."
            action={<Button.Root variant="secondary">Review usage</Button.Root>}
            dismissible
            onDismiss={onDismiss}
          />
          <Banner
            tone="info"
            title="Falsy slots check"
            icon={false}
            description={false}
            action={false}
          />
        </main>
      </GiwaProvider>,
    );

    expect(bannerRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("Storage at 85%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review usage" })).toBeInTheDocument();
    const dismissBtn = screen.getByRole("button", { name: "Dismiss" });
    expect((await axe.run(container)).violations).toHaveLength(0);

    dismissBtn.focus();
    await user.keyboard("{Enter}");
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Storage at 85%")).not.toBeInTheDocument();

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <Banner
            key="ko-banner"
            tone="info"
            title="점검 예정 안내"
            dismissible
            dismissLabel="알림 닫기"
          />
          <Banner key="ko-default" tone="info" title="기본 닫기 버튼" dismissible />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "알림 닫기" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "닫기" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders LoadingState in skeleton, spinner, and dots variants with non-finite line guard across en and ko with 0 axe violations", async () => {
    const statusRef = createRef<HTMLDivElement>();
    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <LoadingState ref={statusRef} variant="skeleton" lines={4} />
          <LoadingState variant="skeleton" lines={Number.NaN} />
          <LoadingState variant="spinner" inline label="Syncing glossary" />
          <LoadingState variant="dots" />
        </main>
      </GiwaProvider>,
    );

    expect(statusRef.current).toHaveAttribute("role", "status");
    expect(statusRef.current).toHaveAttribute("aria-live", "polite");
    expect(statusRef.current).toHaveAttribute("aria-busy", "true");
    // 4 lines from first skeleton + 3 fallback lines from NaN skeleton
    expect(container.querySelectorAll(".giwa-loading-state__line")).toHaveLength(7);
    expect(screen.getByRole("progressbar", { name: "Syncing glossary" })).toBeInTheDocument();
    expect(screen.getAllByRole("status").length).toBeGreaterThanOrEqual(4);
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

  it("renders ErrorState with default bilingual heading/retry, block description, keyboard retry, errorCode, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const errorRef = createRef<HTMLDivElement>();

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <ErrorState
            ref={errorRef}
            description={<p>Could not reach the glossaries API.</p>}
            errorCode="ERR_504"
            onRetry={onRetry}
            secondaryAction={<Button.Root variant="ghost">View logs</Button.Root>}
          />
        </main>
      </GiwaProvider>,
    );

    expect(errorRef.current).toBeInstanceOf(HTMLDivElement);
    expect(errorRef.current).toHaveAttribute("role", "alert");
    expect(errorRef.current).toHaveAttribute("data-tone", "critical");
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("ERR_504")).toBeInTheDocument();
    const retryBtn = screen.getByRole("button", { name: "Try again" });
    retryBtn.focus();
    await user.keyboard("{Enter}");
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

  it("supports Accordion single/multiple/controlled modes, non-collapsible single, disabled semantics, native toggle sync, and keyboard Enter/Space with 0 axe violations", async () => {
    const user = userEvent.setup();
    const accordionRef = createRef<HTMLDivElement>();
    const onControlledChange = vi.fn();

    function AccordionHarness() {
      const [controlled, setControlled] = useState<string[]>(["first"]);
      return (
        <main>
          <Accordion
            ref={accordionRef}
            type="single"
            defaultValue={["a"]}
            items={[
              { id: "a", title: "Section A", content: <p>Panel A</p> },
              { id: "b", title: "Section B", content: <p>Panel B</p> },
              { id: "c", title: "Disabled C", content: <p>Panel C</p>, disabled: true },
            ]}
          />
          <Accordion
            type="single"
            collapsible={false}
            defaultValue={["pinned"]}
            items={[
              { id: "pinned", title: "Pinned item", content: <p>Pinned body</p> },
              { id: "other", title: "Other item", content: <p>Other body</p> },
            ]}
          />
          <Accordion
            type="multiple"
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

    expect(accordionRef.current).toBeInstanceOf(HTMLDivElement);

    const summaryA = screen.getByText("Section A");
    const summaryB = screen.getByText("Section B");
    const summaryC = screen.getByText("Disabled C");
    expect(summaryA.closest("details")).toHaveAttribute("open");
    expect(summaryB.closest("details")).not.toHaveAttribute("open");
    expect(summaryC).toHaveAttribute("aria-disabled", "true");
    expect(summaryC).toHaveAttribute("tabindex", "-1");

    await user.click(summaryB);
    expect(summaryB.closest("details")).toHaveAttribute("open");
    expect(summaryA.closest("details")).not.toHaveAttribute("open");

    // Disabled item ignores click and keyboard toggles
    await user.click(summaryC);
    summaryC.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(summaryC.closest("details")).not.toHaveAttribute("open");

    // Keyboard toggle via Enter and Space + held repeat prevention
    summaryA.focus();
    await user.keyboard("{Enter}");
    expect(summaryA.closest("details")).toHaveAttribute("open");
    const enterRepeat = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    summaryA.dispatchEvent(enterRepeat);
    expect(enterRepeat.defaultPrevented).toBe(true);
    expect(summaryA.closest("details")).toHaveAttribute("open");
    const spaceRepeat = new KeyboardEvent("keydown", {
      key: " ",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    summaryA.dispatchEvent(spaceRepeat);
    expect(spaceRepeat.defaultPrevented).toBe(true);
    expect(summaryA.closest("details")).toHaveAttribute("open");

    await user.keyboard(" ");
    expect(summaryA.closest("details")).not.toHaveAttribute("open");

    // Simulated external find-in-page native toggle event reconciles openIds state
    const detailsA = summaryA.closest("details");
    expect(detailsA).not.toBeNull();
    if (detailsA) {
      detailsA.open = true;
      fireEvent(detailsA, new Event("toggle"));
      expect(detailsA).toHaveAttribute("open");
      await user.click(summaryA);
      expect(detailsA).not.toHaveAttribute("open");
    }

    // collapsible={false} keeps the currently open single-mode item open when clicked again
    const pinnedSummary = screen.getByText("Pinned item");
    expect(pinnedSummary.closest("details")).toHaveAttribute("open");
    await user.click(pinnedSummary);
    expect(pinnedSummary.closest("details")).toHaveAttribute("open");

    // Multiple mode keeps existing open item when toggling second
    await user.click(screen.getByText("Ctrl 2"));
    expect(onControlledChange).toHaveBeenCalledWith(["first", "second"]);

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("supports ActionMenu keyboard navigation, focus restoration, labeled trigger naming, falsy trigger fallback, disabled items, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    const onRun = vi.fn();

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
                id: "disabled-item",
                label: "Locked critical",
                tone: "critical",
                disabled: true,
                onSelect: onDelete,
              },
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

    // Keyboard open, verify items & groups, Escape restores focus
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = screen.getByRole("menu", { name: "More actions" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(within(menu).getByRole("group", { name: "Manage" })).toBeInTheDocument();
    expect(within(menu).getByText("⌘D")).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Delete glossary" })).toHaveAttribute(
      "data-giwa-tone",
      "critical",
    );
    expect((await axe.run(container)).violations).toHaveLength(0);

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();

    // Reopen via keyboard (initial focus lands on Duplicate), move ArrowDown -> ArrowUp, select Duplicate with Enter
    await user.keyboard("{Enter}");
    expect(within(menu).getByRole("menuitem", { name: /Duplicate/ })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(within(menu).getByRole("menuitem", { name: "Locked critical" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{Enter}");
    expect(onDuplicate).toHaveBeenCalledTimes(1);

    // Disabled item never triggers onSelect
    await user.click(trigger);
    await user.click(within(menu).getByRole("menuitem", { name: "Locked critical" }));
    expect(onDelete).not.toHaveBeenCalled();

    // Falsy or whitespace triggers fall back to localized icon-only button
    rerender(
      <GiwaProvider locale="en">
        <main>
          <ActionMenu
            key="falsy-trigger"
            trigger={false}
            items={[{ id: "fallback", label: "Fallback", onSelect: onRun }]}
          />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "More actions" })).toBeInTheDocument();

    rerender(
      <GiwaProvider locale="en">
        <main>
          <ActionMenu
            key="blank-trigger"
            trigger="   "
            items={[{ id: "blank", label: "Blank", onSelect: onRun }]}
          />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "More actions" })).toBeInTheDocument();

    // Labeled trigger links Menu.Content via trigger name in Korean
    rerender(
      <GiwaProvider locale="ko">
        <main>
          <ActionMenu
            key="ko-labeled"
            trigger="작업"
            items={[{ id: "run", label: "실행", onSelect: onRun }]}
          />
          <ActionMenu key="ko-fallback" items={[{ id: "run-2", label: "실행", onSelect: onRun }]} />
        </main>
      </GiwaProvider>,
    );
    const labeledBtn = screen.getByRole("button", { name: "작업" });
    expect(screen.getByRole("button", { name: "추가 작업" })).toBeInTheDocument();

    await user.click(labeledBtn);
    const koLabeledMenu = screen.getByRole("menu", { name: "작업" });
    expect(koLabeledMenu).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });
});

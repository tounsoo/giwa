import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vite-plus/test";
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Chip,
  Coachmark,
  Code,
  DataList,
  Dialog,
  GiwaProvider,
  Kbd,
  Meter,
  Nav,
  Pagination,
  Popover,
  Progress,
  Steps,
  Tabs,
  Tooltip,
  VisuallyHidden,
} from "../../src/index";

let errorSpy: MockInstance<(...args: unknown[]) => void> | undefined;
let warnSpy: MockInstance<(...args: unknown[]) => void> | undefined;

beforeEach(() => {
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  const errCalls = errorSpy?.mock.calls ?? [];
  const warnCalls = warnSpy?.mock.calls ?? [];
  errorSpy?.mockRestore();
  warnSpy?.mockRestore();
  errorSpy = undefined;
  warnSpy = undefined;
  expect(errCalls, "Unexpected console.error during test").toEqual([]);
  expect(warnCalls, "Unexpected console.warn during test").toEqual([]);
});

describe("Wave 3 Navigation, Overlays & Data Display components", () => {
  it("supports Tabs controlled/uncontrolled switching, keyboard navigation, disabled tabs, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const tabsRef = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider>
        <main>
          <Tabs
            ref={tabsRef}
            listLabel="Workspace panels"
            onValueChange={onValueChange}
            items={[
              { value: "overview", label: "Overview", content: <p>Overview body</p> },
              { value: "disabled", label: "Disabled", content: <p>Hidden</p>, disabled: true },
              { value: "logs", label: "Audit Logs", content: <p>Audit logs body</p> },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    expect(tabsRef.current).toBeInstanceOf(HTMLDivElement);
    const overviewTab = screen.getByRole("tab", { name: "Overview" });
    const logsTab = screen.getByRole("tab", { name: "Audit Logs" });
    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Overview body")).toBeVisible();
    expect((await axe.run(container)).violations).toEqual([]);

    overviewTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(logsTab).toHaveFocus();
    expect(logsTab).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenCalledWith("logs");
    expect(screen.getByText("Audit logs body")).toBeVisible();

    const controlledChange = vi.fn();
    rerender(
      <GiwaProvider>
        <main>
          <Tabs
            listLabel="Workspace panels"
            value="overview"
            onValueChange={controlledChange}
            items={[
              { value: "overview", label: "Overview", content: <p>Overview body</p> },
              { value: "logs", label: "Audit Logs", content: <p>Audit logs body</p> },
            ]}
          />
        </main>
      </GiwaProvider>,
    );
    await user.click(screen.getByRole("tab", { name: "Audit Logs" }));
    expect(controlledChange).toHaveBeenCalledWith("logs");
  });

  it("renders Breadcrumbs with current page marker, click handling, empty guard, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const navRef = createRef<HTMLElement>();
    const onHomeClick = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider>
        <main>
          <Breadcrumbs
            ref={navRef}
            separator="›"
            items={[
              { id: "home", label: "Home", onClick: onHomeClick },
              { id: "rooms", label: "Sanctuaries", href: "/sanctuaries" },
              { id: "main", label: "Main Sanctuary" },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    expect(navRef.current).toBeInstanceOf(HTMLElement);
    const homeLink = screen.getByRole("link", { name: "Home" });
    await user.click(homeLink);
    expect(onHomeClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Main Sanctuary")).toHaveAttribute("aria-current", "page");
    expect((await axe.run(container)).violations).toEqual([]);

    rerender(
      <GiwaProvider>
        <main>
          <Breadcrumbs items={[]} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("renders Pagination with bilingual labels, ellipsis, bounds aria-disabled, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const navRef = createRef<HTMLElement>();
    const onPageChange = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <main>
          <Pagination ref={navRef} page={1} totalPages={10} onPageChange={onPageChange} />
        </main>
      </GiwaProvider>,
    );

    expect(navRef.current).toBeInstanceOf(HTMLElement);
    const prevBtn = screen.getByRole("button", { name: "이전" });
    const nextBtn = screen.getByRole("button", { name: "다음" });
    expect(prevBtn).toHaveAttribute("aria-disabled", "true");
    expect(nextBtn).not.toHaveAttribute("aria-disabled");
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    expect((await axe.run(container)).violations).toEqual([]);

    await user.click(prevBtn);
    expect(onPageChange).not.toHaveBeenCalled();

    await user.click(nextBtn);
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.click(screen.getByRole("button", { name: "10" }));
    expect(onPageChange).toHaveBeenCalledWith(10);

    rerender(
      <GiwaProvider locale="en">
        <main>
          <Pagination page={5} totalPages={0} onPageChange={onPageChange} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("renders Nav with grouped items, flat items, nested branches, localized default label, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const navRef = createRef<HTMLElement>();
    const onSelectGlossary = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <Nav
          ref={navRef}
          groups={[
            {
              id: "ops",
              label: "운영",
              items: [
                {
                  id: "glossary",
                  label: "용어집",
                  current: true,
                  onSelect: onSelectGlossary,
                  defaultOpen: false,
                  branchLabel: "용어집 하위 페이지",
                  children: [{ id: "approved", label: "승인 용어", href: "#approved" }],
                },
                { id: "queue", label: "대기열", href: "#queue" },
              ],
            },
          ]}
        />
      </GiwaProvider>,
    );

    expect(navRef.current).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("navigation", { name: "탐색" })).toBeInTheDocument();
    const glossaryLink = screen.getByRole("link", { name: "용어집" });
    expect(glossaryLink).toHaveAttribute("aria-current", "page");
    await user.click(glossaryLink);
    expect(onSelectGlossary).toHaveBeenCalledTimes(1);
    expect((await axe.run(container)).violations).toEqual([]);

    rerender(
      <GiwaProvider locale="en">
        <Nav
          aria-label="Flat menu"
          items={[{ id: "overview", label: "Overview", href: "#overview", current: true }]}
        />
      </GiwaProvider>,
    );
    expect(screen.getByRole("navigation", { name: "Flat menu" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("renders Dialog with locked dialog role, localized close button, Escape focus restore, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const dialogRef = createRef<HTMLDialogElement>();

    function DialogHarness() {
      const [open, setOpen] = useState(false);
      const triggerRef = useRef<HTMLButtonElement | null>(null);

      return (
        <main>
          <Button ref={triggerRef} onClick={() => setOpen(true)}>
            Open dialog
          </Button>
          <Dialog
            ref={dialogRef}
            open={open}
            onOpenChange={(next) => setOpen(next)}
            restoreFocusRef={triggerRef}
            title="Channel Status"
            description="Audio input and live caption streams are synchronized."
            footer={
              <Button variant="primary" onClick={() => setOpen(false)}>
                Done
              </Button>
            }
          >
            <p>Stream latency is 42ms.</p>
          </Dialog>
        </main>
      );
    }

    const { container } = render(
      <GiwaProvider locale="ko">
        <DialogHarness />
      </GiwaProvider>,
    );

    expect(dialogRef.current).toBeInstanceOf(HTMLDialogElement);
    expect((await axe.run(container)).violations).toEqual([]);

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Channel Status" });
    expect(dialog).toBeVisible();
    expect(within(dialog).getByRole("button", { name: "닫기" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("renders Popover in triggerLabel and renderTrigger modes with accessible naming, Escape restore, empty title guard, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const popoverRef = createRef<HTMLDivElement>();

    const { container, rerender } = render(
      <GiwaProvider>
        <main>
          <Popover ref={popoverRef} triggerLabel="Display options" title="Caption Display">
            <p>Show speaker labels</p>
          </Popover>
        </main>
      </GiwaProvider>,
    );

    expect(popoverRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);

    const trigger = screen.getByRole("button", { name: "Display options" });
    await user.click(trigger);

    const popoverDialog = screen.getByRole("dialog", { name: "Caption Display" });
    expect(popoverDialog).toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect((await axe.run(container)).violations).toEqual([]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();

    rerender(
      <GiwaProvider>
        <main>
          <Popover
            renderTrigger={(wire) => (
              <Button {...wire} variant="primary">
                Custom trigger
              </Button>
            )}
            title=""
          >
            <p>Safe empty title fallback</p>
          </Popover>
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "Custom trigger" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("renders Tooltip in non-interactive and interactive modes with keyboard focus, Escape dismissal, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const tipRef = createRef<HTMLSpanElement>();

    const { container } = render(
      <GiwaProvider>
        <main>
          <Tooltip ref={tipRef} content="Opens quick search" showDelay={0}>
            {(triggerProps) => <Button {...triggerProps}>Quick search</Button>}
          </Tooltip>
          <Tooltip
            interactive
            aria-label="Shortcut help"
            content={
              <span>
                Press <Kbd>Cmd</Kbd>+<Kbd>K</Kbd>
              </span>
            }
            defaultOpen
          >
            {(triggerProps) => <Button {...triggerProps}>Shortcuts</Button>}
          </Tooltip>
        </main>
      </GiwaProvider>,
    );

    const interactiveTip = screen.getByRole("dialog", { name: "Shortcut help" });
    expect(interactiveTip).toBeVisible();
    expect((await axe.run(container)).violations).toEqual([]);

    await user.tab();
    const firstButton = screen.getByRole("button", { name: "Quick search" });
    expect(firstButton).toHaveFocus();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Opens quick search");
    expect(tipRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(firstButton).toHaveAttribute("aria-describedby", tooltip.id);
    expect((await axe.run(container)).violations).toEqual([]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });

  it("renders Coachmark with controlled/uncontrolled close, localized label, focus restoration, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const coachmarkRef = createRef<HTMLDivElement>();

    function CoachmarkHarness() {
      const triggerRef = useRef<HTMLButtonElement | null>(null);
      const [open, setOpen] = useState(false);

      return (
        <main>
          <Button ref={triggerRef} onClick={() => setOpen(true)}>
            Show tip
          </Button>
          <Coachmark
            ref={coachmarkRef}
            open={open}
            onOpenChange={(next) => setOpen(next)}
            targetRef={triggerRef}
            restoreFocusRef={triggerRef}
            title="Broadcast Tip"
            description="Keep room names concise."
          />
        </main>
      );
    }

    const { container } = render(
      <GiwaProvider locale="ko">
        <CoachmarkHarness />
      </GiwaProvider>,
    );

    expect(coachmarkRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);

    const trigger = screen.getByRole("button", { name: "Show tip" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Broadcast Tip" });
    expect(dialog).toBeVisible();
    expect((await axe.run(container)).violations).toEqual([]);

    await user.click(within(dialog).getByRole("button", { name: "닫기" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("renders Badge, Avatar, and Chip with auto-initials, image fallback, localized Chip removal, refs, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const badgeRef = createRef<HTMLSpanElement>();
    const avatarRef = createRef<HTMLSpanElement>();
    const chipRef = createRef<HTMLSpanElement>();
    const onRemove = vi.fn();

    const { container } = render(
      <GiwaProvider locale="ko">
        <main>
          <Badge ref={badgeRef} tone="info">
            Beta
          </Badge>
          <Avatar ref={avatarRef} label="Ada Lovelace" tone="category-1" />
          <Avatar label="한글" />
          <Avatar label="Grace Hopper" src="/avatar.png" />
          <Chip ref={chipRef} tone="category-2" onRemove={onRemove}>
            주일 예배
          </Chip>
        </main>
      </GiwaProvider>,
    );

    expect(badgeRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(avatarRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(chipRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
    expect(screen.getByRole("img", { name: "한글" })).toHaveTextContent("한글");
    const graceImgContainer = screen.getByRole("img", { name: "Grace Hopper" });
    const imgEl = container.querySelector("img");
    expect(graceImgContainer).toContainElement(imgEl);
    expect(imgEl).toHaveAttribute("src", "/avatar.png");
    expect(imgEl).toHaveAttribute("alt", "");
    expect((await axe.run(container)).violations).toEqual([]);

    const removeButton = screen.getByRole("button", { name: "주일 예배 제거" });
    await user.click(removeButton);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("renders Progress and Meter with visible labels, indeterminate mode, empty label guard, ref forwarding, and 0 axe violations", async () => {
    const progressRef = createRef<HTMLProgressElement>();
    const meterRef = createRef<HTMLMeterElement>();

    const { container } = render(
      <GiwaProvider>
        <main>
          <Progress
            ref={progressRef}
            label="Syncing transcript"
            value={60}
            max={100}
            valueLabel="60%"
          />
          <Progress aria-label="Preparing audio" />
          <Progress label="" value={10} max={100} />
          <Meter
            ref={meterRef}
            label="Quota used"
            value={75}
            min={0}
            max={100}
            high={85}
            optimum={20}
            valueLabel="75%"
          />
          <Meter aria-label="Queue saturation" value={40} max={100} />
        </main>
      </GiwaProvider>,
    );

    expect(progressRef.current).toBeInstanceOf(HTMLProgressElement);
    expect(meterRef.current).toBeInstanceOf(HTMLMeterElement);
    expect(screen.getByRole("progressbar", { name: "Syncing transcript" })).toHaveAttribute(
      "value",
      "60",
    );
    expect(screen.getByRole("progressbar", { name: "Preparing audio" })).not.toHaveAttribute(
      "value",
    );
    expect(container.querySelectorAll("progress[aria-labelledby]").length).toBe(1);
    expect(screen.getByRole("meter", { name: "Quota used" })).toHaveAttribute("value", "75");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("renders DataList, Steps, Code, Kbd, and VisuallyHidden with semantic DOM, refs, and 0 axe violations", async () => {
    const dataListRef = createRef<HTMLDListElement>();
    const stepsRef = createRef<HTMLOListElement>();
    const codeRef = createRef<HTMLElement>();
    const kbdRef = createRef<HTMLElement>();
    const vhRef = createRef<HTMLSpanElement>();

    const { container } = render(
      <GiwaProvider>
        <main>
          <DataList
            ref={dataListRef}
            orientation="vertical"
            items={[
              { id: "room", term: "Room", details: "Main Sanctuary" },
              { id: "status", term: "Status", details: "Live" },
            ]}
          />
          <Steps
            ref={stepsRef}
            steps={[
              { id: "1", label: "Connect", status: "done" },
              { id: "2", label: "Verify", status: "current" },
              { id: "3", label: "Publish", status: "pending" },
            ]}
          />
          <p>
            Run <Code ref={codeRef}>giwa doctor</Code> or press{" "}
            <Kbd ref={kbdRef}>
              <Kbd>Cmd</Kbd>+<Kbd>K</Kbd>
            </Kbd>
            .
          </p>
          <VisuallyHidden ref={vhRef} focusable>
            <a href="#end">Jump to summary</a>
          </VisuallyHidden>
        </main>
      </GiwaProvider>,
    );

    expect(dataListRef.current).toBeInstanceOf(HTMLDListElement);
    expect(stepsRef.current).toBeInstanceOf(HTMLOListElement);
    expect(stepsRef.current).toHaveAttribute("data-variant", "progress");
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Verify");
    expect(codeRef.current?.tagName).toBe("CODE");
    expect(kbdRef.current?.tagName).toBe("KBD");
    expect(vhRef.current).toBeInstanceOf(HTMLSpanElement);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});

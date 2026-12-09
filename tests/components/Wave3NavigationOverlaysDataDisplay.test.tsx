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
  it("supports Tabs controlled/uncontrolled switching, skips leading disabled tab, keyboard navigation, ref forwarding, and 0 axe violations", async () => {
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
              { value: "disabled", label: "Disabled", content: <p>Hidden</p>, disabled: true },
              { value: "overview", label: "Overview", content: <p>Overview body</p> },
              { value: "logs", label: "Audit Logs", content: <p>Audit logs body</p> },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    expect(tabsRef.current).toBeInstanceOf(HTMLDivElement);
    const disabledTab = screen.getByRole("tab", { name: "Disabled" });
    const overviewTab = screen.getByRole("tab", { name: "Overview" });
    const logsTab = screen.getByRole("tab", { name: "Audit Logs" });
    expect(disabledTab).toHaveAttribute("aria-selected", "false");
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

  it("renders Breadcrumbs with KO default landmark name, custom render link preserving undefined href, current page marker, empty guard, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const navRef = createRef<HTMLElement>();
    const onHomeClick = vi.fn();
    let capturedRenderHref: string | undefined = "not-called";

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <main>
          <Breadcrumbs
            ref={navRef}
            separator="›"
            items={[
              { id: "home", label: "홈", onClick: onHomeClick },
              {
                id: "rooms",
                label: "방송실",
                render: (props) => {
                  capturedRenderHref = props.href;
                  return (
                    <a {...props} href="/sanctuaries">
                      {props.children}
                    </a>
                  );
                },
              },
              { id: "main", label: "본당" },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    expect(navRef.current).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("navigation", { name: "탐색 경로" })).toBeInTheDocument();
    expect(capturedRenderHref).toBeUndefined();
    const homeLink = screen.getByRole("link", { name: "홈" });
    await user.click(homeLink);
    expect(onHomeClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("본당")).toHaveAttribute("aria-current", "page");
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

  it("renders Pagination with bilingual labels, ellipsis, bounds aria-disabled, NaN page clamping, ref forwarding, and 0 axe violations", async () => {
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
          <Pagination page={Number.NaN} totalPages={5} onPageChange={onPageChange} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");

    rerender(
      <GiwaProvider locale="en">
        <main>
          <Pagination page={5} totalPages={0} onPageChange={onPageChange} />
        </main>
      </GiwaProvider>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("renders Nav with grouped/flat items, persistent branch toggle across sibling re-renders, onClick-only preventDefault, render href pass-through, localized fallback, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const navRef = createRef<HTMLElement>();
    const onClickOnly = vi.fn();
    let capturedRenderHref: string | undefined = "not-called";

    function NavHarness() {
      const [activeId, setActiveId] = useState<"glossary" | "queue">("glossary");

      return (
        <Nav
          ref={navRef}
          aria-label="   "
          groups={[
            {
              id: "ops",
              label: "운영",
              items: [
                {
                  id: "glossary",
                  label: "용어집",
                  current: activeId === "glossary",
                  onSelect: () => setActiveId("glossary"),
                  defaultOpen: false,
                  branchLabel: "용어집 하위 페이지",
                  children: [{ id: "approved", label: "승인 용어", href: "#approved" }],
                },
                {
                  id: "queue",
                  label: "대기열",
                  current: activeId === "queue",
                  onSelect: () => setActiveId("queue"),
                },
                {
                  id: "logs",
                  label: "감사 로그",
                  onClick: (event) => onClickOnly(event.defaultPrevented),
                },
                {
                  id: "docs",
                  label: "문서",
                  render: (props) => {
                    capturedRenderHref = props.href;
                    return (
                      <a {...props} href="/docs">
                        {props.children}
                      </a>
                    );
                  },
                },
              ],
            },
          ]}
        />
      );
    }

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <NavHarness />
      </GiwaProvider>,
    );

    expect(navRef.current).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("navigation", { name: "탐색" })).toBeInTheDocument();
    expect(capturedRenderHref).toBeUndefined();

    const detailsEl = container.querySelector("details");
    expect(detailsEl).not.toBeNull();
    expect(detailsEl?.open).toBe(false);

    const branchToggle = container.querySelector("summary");
    expect(branchToggle).not.toBeNull();
    if (branchToggle) {
      await user.click(branchToggle);
    }
    expect(detailsEl?.open).toBe(true);

    const queueLink = screen.getByRole("link", { name: "대기열" });
    await user.click(queueLink);
    expect(queueLink).toHaveAttribute("aria-current", "page");
    expect(detailsEl?.open).toBe(true);

    await user.click(screen.getByRole("link", { name: "감사 로그" }));
    expect(onClickOnly).toHaveBeenCalledWith(true);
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
            closeLabel="   "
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

  it("renders Popover with accessible naming, Escape restore, open empty-title fallback, React 19 callback ref cleanup, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const callbackCleanup = vi.fn();
    let attachedNode: HTMLDivElement | null = null;

    const { container, rerender, unmount } = render(
      <GiwaProvider>
        <main>
          <Popover
            ref={(node) => {
              attachedNode = node;
              return callbackCleanup;
            }}
            triggerLabel="Display options"
            title="Caption Display"
          >
            <p>Show speaker labels</p>
          </Popover>
        </main>
      </GiwaProvider>,
    );

    expect(attachedNode).toBeInstanceOf(HTMLDivElement);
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
    await user.click(screen.getByRole("button", { name: "Custom trigger" }));
    expect(screen.getByText("Safe empty title fallback")).toBeVisible();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);

    unmount();
    expect(callbackCleanup).toHaveBeenCalledTimes(1);
  });

  it("renders Tooltip in non-interactive and closed/open interactive modes with callback ref cleanup and 0 axe violations", async () => {
    const user = userEvent.setup();
    const callbackCleanup = vi.fn();
    let tipNode: HTMLSpanElement | null = null;

    const { container, unmount } = render(
      <GiwaProvider>
        <main>
          <Tooltip
            ref={(node) => {
              tipNode = node;
              return callbackCleanup;
            }}
            content="Opens quick search"
            showDelay={0}
          >
            {(triggerProps) => <Button {...triggerProps}>Quick search</Button>}
          </Tooltip>
          <Tooltip
            interactive
            aria-label="Closed help"
            content={<a href="#closed-help">Help docs</a>}
          >
            {(triggerProps) => <Button {...triggerProps}>Closed help trigger</Button>}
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

    expect(screen.queryByRole("dialog", { name: "Closed help" })).not.toBeInTheDocument();
    const interactiveTip = screen.getByRole("dialog", { name: "Shortcut help" });
    expect(interactiveTip).toBeVisible();
    expect((await axe.run(container)).violations).toEqual([]);

    await user.tab();
    const firstButton = screen.getByRole("button", { name: "Quick search" });
    expect(firstButton).toHaveFocus();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Opens quick search");
    expect(tipNode).toBeInstanceOf(HTMLSpanElement);
    expect(firstButton).toHaveAttribute("aria-describedby", tooltip.id);
    expect((await axe.run(container)).violations).toEqual([]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());

    unmount();
    expect(callbackCleanup).toHaveBeenCalledTimes(1);
  });

  it("renders Coachmark with controlled and uncontrolled close, empty title guard, focus restoration, ref forwarding, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const coachmarkRef = createRef<HTMLDivElement>();

    function ControlledCoachmarkHarness() {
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

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <ControlledCoachmarkHarness />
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

    function UncontrolledCoachmarkHarness() {
      const triggerRef = useRef<HTMLButtonElement | null>(null);

      return (
        <main>
          <Button ref={triggerRef}>Uncontrolled anchor</Button>
          <Coachmark
            defaultOpen
            targetRef={triggerRef}
            restoreFocusRef={triggerRef}
            title=""
            aria-label="Fallback Coachmark"
            description="Dismissible uncontrolled coachmark."
          />
        </main>
      );
    }

    rerender(
      <GiwaProvider locale="en">
        <UncontrolledCoachmarkHarness />
      </GiwaProvider>,
    );

    const uncontrolledDialog = screen.getByRole("dialog", { name: "Fallback Coachmark" });
    expect(uncontrolledDialog).toBeVisible();
    expect(uncontrolledDialog.querySelector("[data-todae-coachmark-title]")).toBeNull();
    expect((await axe.run(container)).violations).toEqual([]);

    await user.click(within(uncontrolledDialog).getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Fallback Coachmark" })).not.toBeInTheDocument(),
    );
  });

  it("renders Badge, Avatar, and Chip with auto-initials, whitespace decorative fallback, image alt='', localized removal, refs, and 0 axe violations", async () => {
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
          <Avatar label="   " />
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
    expect(container.querySelectorAll('[aria-hidden="true"].giwa-avatar')).toHaveLength(1);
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

  it("renders DataList, Steps (EN & KO localized), Code, Kbd, and VisuallyHidden with semantic DOM, refs, and 0 axe violations", async () => {
    const dataListRef = createRef<HTMLDListElement>();
    const stepsRef = createRef<HTMLOListElement>();
    const codeRef = createRef<HTMLElement>();
    const kbdRef = createRef<HTMLElement>();
    const vhRef = createRef<HTMLSpanElement>();

    const { container } = render(
      <GiwaProvider locale="ko">
        <main>
          <DataList
            ref={dataListRef}
            orientation="vertical"
            items={[
              { id: "room", term: "예배실", details: "본당" },
              { id: "status", term: "상태", details: "송출 중" },
            ]}
          />
          <Steps
            ref={stepsRef}
            steps={[
              { id: "1", label: "연결", status: "done" },
              { id: "2", label: "검수", status: "current" },
              { id: "3", label: "게시", status: "pending" },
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
            <a href="#end">요약으로 이동</a>
          </VisuallyHidden>
        </main>
      </GiwaProvider>,
    );

    expect(dataListRef.current).toBeInstanceOf(HTMLDListElement);
    expect(stepsRef.current).toBeInstanceOf(HTMLOListElement);
    expect(stepsRef.current).toHaveAttribute("data-variant", "progress");
    const currentStep = screen.getByRole("listitem", { current: "step" });
    expect(currentStep).toHaveTextContent("검수");
    expect(currentStep).toHaveTextContent("진행 중");
    expect(screen.getByText(/^완료/)).toBeInTheDocument();
    expect(screen.getByText(/^대기 중/)).toBeInTheDocument();
    expect(codeRef.current?.tagName).toBe("CODE");
    expect(kbdRef.current?.tagName).toBe("KBD");
    expect(vhRef.current).toBeInstanceOf(HTMLSpanElement);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("omits blank ARIA attributes, trims whitespace labels, avoids empty Dialog title heading, and enforces single Breadcrumbs current marker", async () => {
    const coachAnchorRef = createRef<HTMLButtonElement>();

    render(
      <GiwaProvider locale="ko">
        <main>
          <Progress label="" value={10} max={100} data-testid="prog-empty-label" />
          <Progress label="   " value={20} max={100} data-testid="prog-ws-label" />
          <Progress aria-label="   " value={30} max={100} data-testid="prog-ws-al" />
          <Progress aria-labelledby="   " value={40} max={100} data-testid="prog-ws-alb" />
          <Progress aria-label="  Sync progress  " value={50} max={100} data-testid="prog-trim" />

          <Meter label="" value={10} max={100} data-testid="meter-empty-label" />
          <Meter label="   " value={20} max={100} data-testid="meter-ws-label" />
          <Meter aria-label="   " value={30} max={100} data-testid="meter-ws-al" />
          <Meter aria-labelledby="   " value={40} max={100} data-testid="meter-ws-alb" />
          <Meter aria-label="  Storage gauge  " value={50} max={100} data-testid="meter-trim" />

          <Breadcrumbs
            aria-label="   "
            aria-labelledby="   "
            items={[
              { id: "home", label: "홈", href: "/" },
              { id: "mid", label: "현재 단계", current: true },
              { id: "tail", label: "다음 링크", href: "/next" },
            ]}
          />

          <Pagination
            page={2}
            totalPages={5}
            onPageChange={() => {}}
            aria-label="   "
            aria-labelledby="   "
            previousLabel="   "
            nextLabel="   "
          />

          <Dialog open title="" aria-label="  Fallback dialog  " onOpenChange={() => {}}>
            <p>Fallback dialog body</p>
          </Dialog>

          <Dialog
            open
            title="Primary Title Dialog"
            aria-label="   "
            aria-labelledby="   "
            onOpenChange={() => {}}
          >
            <p>Named dialog body</p>
          </Dialog>

          <Popover
            defaultOpen
            triggerLabel="Display panel"
            triggerAriaLabel="   "
            aria-label="  Panel Details  "
          >
            <p>Panel content</p>
          </Popover>

          <Tooltip
            interactive
            aria-label="   "
            content="Non-dialog blank label fallback"
            defaultOpen
          >
            {(wire) => <Button {...wire}>Blank AL Tip</Button>}
          </Tooltip>
          <Tooltip
            interactive
            aria-labelledby="   "
            content="Non-dialog blank labelled fallback"
            defaultOpen
          >
            {(wire) => <Button {...wire}>Blank ALB Tip</Button>}
          </Tooltip>
          <Tooltip interactive aria-label="  Shortcut help  " content="Press Cmd+K" defaultOpen>
            {(wire) => <Button {...wire}>Trimmed Tip</Button>}
          </Tooltip>

          <Button ref={coachAnchorRef}>Tip anchor</Button>
          <Coachmark
            defaultOpen
            targetRef={coachAnchorRef}
            title="Broadcast Tip"
            aria-label="   "
            aria-labelledby="   "
            description="Coachmark body"
          />
        </main>
      </GiwaProvider>,
    );

    // 1. Progress & Meter: no aria-label="", no whitespace aria-label/aria-labelledby, trimmed valid labels
    for (const id of [
      "prog-empty-label",
      "prog-ws-label",
      "prog-ws-al",
      "prog-ws-alb",
      "meter-empty-label",
      "meter-ws-label",
      "meter-ws-al",
      "meter-ws-alb",
    ]) {
      const node = screen.getByTestId(id);
      expect(node).not.toHaveAttribute("aria-label");
      expect(node).not.toHaveAttribute("aria-labelledby");
    }
    expect(screen.getByTestId("prog-trim")).toHaveAttribute("aria-label", "Sync progress");
    expect(screen.getByTestId("meter-trim")).toHaveAttribute("aria-label", "Storage gauge");

    // 2. Breadcrumbs: only one aria-current="page", tail stays link, fallback landmark name in KO
    const breadcrumbNav = screen.getByRole("navigation", { name: "탐색 경로" });
    expect(breadcrumbNav).not.toHaveAttribute("aria-label", "   ");
    expect(breadcrumbNav).not.toHaveAttribute("aria-labelledby", "   ");
    const currentItems = breadcrumbNav.querySelectorAll('[aria-current="page"]');
    expect(currentItems).toHaveLength(1);
    expect(currentItems[0]).toHaveTextContent("현재 단계");
    expect(within(breadcrumbNav).getByRole("link", { name: "다음 링크" })).toHaveAttribute(
      "href",
      "/next",
    );

    // 3. Pagination: fallback landmark name and trimmed KO prev/next labels
    const pageNav = screen.getByRole("navigation", { name: "페이지 탐색" });
    expect(pageNav).not.toHaveAttribute("aria-label", "   ");
    expect(pageNav).not.toHaveAttribute("aria-labelledby", "   ");
    expect(within(pageNav).getByRole("button", { name: "이전" })).toBeInTheDocument();
    expect(within(pageNav).getByRole("button", { name: "다음" })).toBeInTheDocument();

    // 4. Dialog: empty title omits empty heading; blank aria-label/labelledby do not clobber Dialog.Title
    const fallbackDialog = screen.getByRole("dialog", { name: "Fallback dialog" });
    expect(within(fallbackDialog).queryByRole("heading")).toBeNull();
    const namedDialog = screen.getByRole("dialog", { name: "Primary Title Dialog" });
    expect(namedDialog).not.toHaveAttribute("aria-label", "   ");
    expect(namedDialog).not.toHaveAttribute("aria-labelledby", "   ");

    // 5. Popover: blank triggerAriaLabel omitted so visible triggerLabel names button; aria-label trimmed
    const popTrigger = screen.getByRole("button", { name: "Display panel" });
    expect(popTrigger).not.toHaveAttribute("aria-label");
    expect(screen.getByRole("dialog", { name: "Panel Details" })).toHaveAttribute(
      "aria-label",
      "Panel Details",
    );

    // 6. Tooltip: blank interactive ARIA falls back to non-dialog role="tooltip" without blank attrs; valid aria-label trims
    expect(screen.getByRole("dialog", { name: "Shortcut help" })).toHaveAttribute(
      "aria-label",
      "Shortcut help",
    );
    const blankTipEl = screen.getByText("Non-dialog blank label fallback");
    expect(blankTipEl).toHaveAttribute("role", "tooltip");
    expect(blankTipEl).not.toHaveAttribute("aria-label");
    const blankAlbTipEl = screen.getByText("Non-dialog blank labelled fallback");
    expect(blankAlbTipEl).toHaveAttribute("role", "tooltip");
    expect(blankAlbTipEl).not.toHaveAttribute("aria-labelledby");

    // 7. Coachmark: blank aria-label/aria-labelledby do not override title's accessible name
    const coachDialog = screen.getByRole("dialog", { name: "Broadcast Tip" });
    expect(coachDialog).not.toHaveAttribute("aria-label", "   ");
    expect(coachDialog).not.toHaveAttribute("aria-labelledby", "   ");
  });
});

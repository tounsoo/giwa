import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@tounsoo/todae";
import axe from "axe-core";
import { createRef } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  createGiwaToaster,
  EmptyState,
  GiwaProvider,
  IconButton,
  StatusBadge,
  Toaster,
} from "../../src/index";

describe("IconButton, StatusBadge, EmptyState, Toaster", () => {
  it("renders IconButton with required aria-label and ref forwarding", async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <GiwaProvider>
        <main>
          <IconButton
            ref={ref}
            aria-label="Edit profile"
            icon={<span aria-hidden="true">✎</span>}
            onClick={onClick}
          />
        </main>
      </GiwaProvider>,
    );

    const btn = screen.getByRole("button", { name: "Edit profile" });
    expect(ref.current).toBe(btn);
    expect(btn).toHaveAttribute("data-button-variant", "ghost");
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("renders StatusBadge with localized default labels and deterministic tones", async () => {
    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <StatusBadge status="live" />
          <StatusBadge status="blocked" />
          <StatusBadge status="staging">Custom staging</StatusBadge>
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(screen.getByText("Blocked")).toBeInTheDocument();
    expect(screen.getByText("Custom staging")).toBeInTheDocument();

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <StatusBadge status="live" />
          <StatusBadge status="blocked" />
        </main>
      </GiwaProvider>,
    );
    expect(screen.getByText("운영 중")).toBeInTheDocument();
    expect(screen.getByText("차단됨")).toBeInTheDocument();
  });

  it("renders EmptyState with single action slot and passes axe-core", async () => {
    const { container } = render(
      <GiwaProvider>
        <main>
          <EmptyState
            icon={<span aria-hidden="true">○</span>}
            title="No sermons yet"
            description="Upload a recording to begin."
            action={<Button.Root>Upload recording</Button.Root>}
          />
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "No sermons yet" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload recording" })).toBeInTheDocument();

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("renders Toaster notifications via createGiwaToaster in en and ko", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const toaster = createGiwaToaster();
    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <p>Workspace</p>
        </main>
        <Toaster toaster={toaster} />
      </GiwaProvider>,
    );

    act(() => {
      toaster.add({
        tone: "success",
        title: "Changes saved",
        description: "Draft published.",
        actionLabel: "Undo",
        onAction: onUndo,
      });
    });

    const enRegion = screen.getByRole("region", { name: "Notifications" });
    expect(enRegion).toBeInTheDocument();
    expect(enRegion).toHaveAttribute("data-swipe-axis", "y");
    expect(await screen.findByText("Changes saved")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <p>Workspace</p>
        </main>
        <Toaster toaster={toaster} swipeDirection="end" />
      </GiwaProvider>,
    );
    act(() => {
      toaster.add({
        tone: "info",
        title: "저장 완료",
      });
    });
    const koRegion = screen.getByRole("region", { name: "알림" });
    expect(koRegion).toBeInTheDocument();
    expect(koRegion).toHaveAttribute("data-swipe-axis", "x");
    expect(await screen.findByText("저장 완료")).toBeInTheDocument();

    rerender(
      <GiwaProvider locale="ko">
        <main>
          <p>Workspace</p>
        </main>
        <Toaster toaster={toaster} swipeDirection="none" />
      </GiwaProvider>,
    );
    expect(screen.getByRole("region", { name: "알림" })).not.toHaveAttribute("data-swipe-axis");

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });
});

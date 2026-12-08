import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@tounsoo/todae";
import axe from "axe-core";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { ConfirmDialog, GiwaProvider } from "../../src/index";

function Harness({
  confirmTone = "critical",
  confirmLabel,
  pending = false,
  onConfirm,
}: {
  confirmTone?: "primary" | "critical";
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <main>
      <Button.Root ref={triggerRef} onClick={() => setOpen(true)}>
        Delete item
      </Button.Root>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete event?"
        description="This action permanently deletes the selected record."
        confirmLabel={confirmLabel}
        confirmTone={confirmTone}
        pending={pending}
        onConfirm={onConfirm}
        restoreFocusRef={triggerRef}
      />
    </main>
  );
}

describe("ConfirmDialog", () => {
  it("renders alertdialog with Cancel focused first, supports Tab/Enter confirm and Korean default labels", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider locale="ko">
        <Harness onConfirm={onConfirm} />
      </GiwaProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Delete item" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete event?" });
    expect(dialog).toBeInTheDocument();

    const cancelButton = screen.getByRole("button", { name: "취소" });
    expect(cancelButton).toHaveFocus();

    const confirmButton = screen.getByRole("button", { name: "확인" });
    expect(confirmButton).toHaveAttribute("data-button-variant", "critical");

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);

    await user.tab();
    expect(confirmButton).toHaveFocus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));

    rerender(
      <GiwaProvider locale="en">
        <Harness confirmTone="primary" pending onConfirm={onConfirm} />
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
  });

  it("ignores backdrop clicks and restores focus to trigger on Cancel and Escape without calling onConfirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <GiwaProvider>
        <Harness confirmLabel="Delete" onConfirm={onConfirm} />
      </GiwaProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Delete item" });
    await user.click(trigger);
    const dialog = screen.getByRole("alertdialog");

    await user.click(dialog);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

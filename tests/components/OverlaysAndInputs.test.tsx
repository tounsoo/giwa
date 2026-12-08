import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  Button,
  Combobox,
  CommandPalette,
  Field,
  FileUpload,
  FormDialog,
  FormField,
  GiwaProvider,
  ResponsiveSheet,
  type ComboboxOption,
  type FileUploadEntry,
} from "../../src/index";

describe("Overlays & interactive inputs (FormDialog, ResponsiveSheet, Combobox, CommandPalette, FileUpload)", () => {
  it("renders FormDialog with single primary submit, pending dismissal lock, errorSummary, focus restoration, and bilingual defaults with 0 axe violations", async () => {
    const user = userEvent.setup();
    const onSubmitted = vi.fn();

    function FormDialogHarness({
      pending = false,
      errorSummary,
    }: {
      pending?: boolean;
      errorSummary?: string;
    }) {
      const [open, setOpen] = useState(false);
      const [title, setTitle] = useState("Sunday Sermon");
      const triggerRef = useRef<HTMLButtonElement>(null);

      return (
        <main>
          <Button.Root ref={triggerRef} type="button" onClick={() => setOpen(true)}>
            Edit entry
          </Button.Root>
          <FormDialog
            open={open}
            onOpenChange={setOpen}
            restoreFocusRef={triggerRef}
            title="Edit translation"
            description="Update the display title before publishing."
            pending={pending}
            errorSummary={errorSummary}
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitted(title);
              if (!pending) setOpen(false);
            }}
          >
            <FormField name="title" label="Display title">
              <Field.TextInput value={title} onValueChange={setTitle} required />
            </FormField>
          </FormDialog>
        </main>
      );
    }

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <FormDialogHarness />
      </GiwaProvider>,
    );

    const openBtn = screen.getByRole("button", { name: "Edit entry" });
    await user.click(openBtn);

    const dialog = await screen.findByRole("dialog", { name: "Edit translation" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    // Non-pending Escape closes and restores focus
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(openBtn).toHaveFocus();

    // Submit form succeeds
    await user.click(openBtn);
    await screen.findByRole("dialog", { name: "Edit translation" });
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmitted).toHaveBeenCalledWith("Sunday Sermon");

    // Reopen in pending + errorSummary mode in Korean: Escape/Cancel disabled
    await user.click(openBtn);
    rerender(
      <GiwaProvider locale="ko">
        <FormDialogHarness pending errorSummary="저장에 실패했습니다." />
      </GiwaProvider>,
    );
    const koDialog = await screen.findByRole("dialog", { name: "Edit translation" });
    expect(koDialog).toHaveAttribute("aria-busy", "true");
    expect(within(koDialog).getByText("저장에 실패했습니다.")).toBeInTheDocument();
    expect(within(koDialog).getByRole("button", { name: "저장" })).toBeDisabled();
    expect(within(koDialog).getByRole("button", { name: "취소" })).toBeDisabled();

    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Edit translation" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("switches ResponsiveSheet between Drawer and BottomSheet presentations with localized close and 0 axe violations", async () => {
    const user = userEvent.setup();

    function SheetHarness({ presentation }: { presentation: "drawer" | "sheet" }) {
      const [open, setOpen] = useState(false);
      const triggerRef = useRef<HTMLButtonElement>(null);
      return (
        <main>
          <Button.Root ref={triggerRef} type="button" onClick={() => setOpen(true)}>
            Inspect row
          </Button.Root>
          <ResponsiveSheet
            open={open}
            onOpenChange={setOpen}
            restoreFocusRef={triggerRef}
            presentation={presentation}
            side="start"
            title="Inspection details"
            description="Review audit trail"
            footer={
              <Button.Root type="button" variant="primary" onClick={() => setOpen(false)}>
                Done
              </Button.Root>
            }
          >
            <p>Row body details</p>
          </ResponsiveSheet>
        </main>
      );
    }

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <SheetHarness presentation="drawer" />
      </GiwaProvider>,
    );

    const openBtn = screen.getByRole("button", { name: "Inspect row" });
    await user.click(openBtn);

    const drawerDialog = await screen.findByRole("dialog", { name: "Inspection details" });
    expect(drawerDialog).toHaveAttribute("data-giwa-presentation", "drawer");
    expect(within(drawerDialog).getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    // Narrow sheet mode in Korean
    rerender(
      <GiwaProvider locale="ko">
        <SheetHarness presentation="sheet" />
      </GiwaProvider>,
    );
    const sheetDialog = await screen.findByRole("dialog", { name: "Inspection details" });
    expect(sheetDialog).toHaveAttribute("data-giwa-presentation", "sheet");
    expect(within(sheetDialog).getByRole("button", { name: "닫기" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    await user.click(within(sheetDialog).getByRole("button", { name: "닫기" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("supports Combobox single/multiple selection, creatable options, async error+retry, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onSingleChange = vi.fn();
    const onMultiChange = vi.fn();
    const onCreate = vi.fn((label: string) => `created-${label}`);

    let attempt = 0;
    const loadOptions = vi.fn(async (query: string): Promise<readonly ComboboxOption[]> => {
      attempt += 1;
      if (attempt === 1) {
        throw new Error("Directory unreachable");
      }
      const base: ComboboxOption[] = [
        { value: "ko", label: "Korean" },
        { value: "en", label: "English" },
      ];
      return query ? base.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : base;
    });

    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <Combobox
            label="Target language"
            options={[
              { value: "ko", label: "Korean" },
              { value: "en", label: "English" },
              { value: "ja", label: "Japanese" },
            ]}
            allowCreate
            onCreate={onCreate}
            onValueChange={onSingleChange}
          />
          <Combobox
            label="Reviewers"
            selectionMode="multiple"
            loadOptions={loadOptions}
            onValueChange={onMultiChange}
          />
        </main>
      </GiwaProvider>,
    );

    // Single select: open, pick option
    const singleInput = screen.getByLabelText("Target language");
    await user.click(singleInput);
    const listbox = await screen.findByRole("listbox", { name: "Target language" });
    await user.click(within(listbox).getByRole("option", { name: "Korean" }));
    expect(onSingleChange).toHaveBeenCalledWith("ko");

    // Creatable option when typing unmatched string
    await user.clear(singleInput);
    await user.type(singleInput, "Spanish");
    const createOption = await screen.findByRole("option", { name: 'Create "Spanish"' });
    await user.click(createOption);
    expect(onCreate).toHaveBeenCalledWith("Spanish", expect.any(AbortSignal));

    // Async combobox error state & retry recovery
    const reviewersInput = screen.getByLabelText("Reviewers");
    await user.click(reviewersInput);
    await screen.findByText("Directory unreachable");
    await user.click(screen.getByRole("button", { name: "Try again" }));

    const asyncListbox = await screen.findByRole("listbox", { name: "Reviewers" });
    await user.click(within(asyncListbox).getByRole("option", { name: "English" }));
    expect(onMultiChange).toHaveBeenCalledWith(["en"]);

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("supports CommandPalette Meta+K/Control+K hotkey, search filtering, keyboard navigation, disabled option skipping, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onNew = vi.fn();
    const onExport = vi.fn();
    const onDisabled = vi.fn();

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <main>
          <Button.Root type="button">Workspace trigger</Button.Root>
          <CommandPalette
            commands={[
              {
                id: "new",
                label: "New project",
                description: "Create a translation project",
                group: "Workspace",
                keywords: ["create", "add"],
                shortcut: ["⌘", "N"],
                onSelect: onNew,
              },
              {
                id: "locked",
                label: "Billing settings",
                group: "Workspace",
                disabled: true,
                onSelect: onDisabled,
              },
              {
                id: "export",
                label: "Export CSV",
                group: "Data",
                shortcut: ["⌘", "E"],
                onSelect: onExport,
              },
            ]}
          />
        </main>
      </GiwaProvider>,
    );

    const anchorBtn = screen.getByRole("button", { name: "Workspace trigger" });
    anchorBtn.focus();

    // Open with Control+K
    await user.keyboard("{Control>}k{/Control}");
    const palette = await screen.findByRole("dialog", { name: "Command palette" });
    expect(palette).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    // ArrowDown skips disabled item ("Billing settings") and reaches "Export CSV"
    const searchInput = within(palette).getByRole("combobox", { name: "Command palette" });
    searchInput.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(onDisabled).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Open with Meta+K, filter to empty in Korean
    rerender(
      <GiwaProvider locale="ko">
        <main>
          <Button.Root type="button">Workspace trigger</Button.Root>
          <CommandPalette
            commands={[
              {
                id: "new",
                label: "New project",
                onSelect: onNew,
              },
            ]}
          />
        </main>
      </GiwaProvider>,
    );
    await user.keyboard("{Meta>}k{/Meta}");
    const koPalette = await screen.findByRole("dialog", { name: "명령 팔레트" });
    const koSearch = within(koPalette).getByRole("combobox", { name: "명령 팔레트" });
    await user.type(koSearch, "zzzz");
    expect(within(koPalette).getByText("일치하는 명령이 없습니다")).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("handles FileUpload valid uploads, maxFiles overflow, maxSize and accept rejections in en/ko, attachment removal, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    function UploadHarness() {
      const [entries, setEntries] = useState<FileUploadEntry[]>([
        {
          id: "existing-1",
          file: new File(["seed"], "existing.txt", { type: "text/plain" }),
          status: "ready",
        },
      ]);

      return (
        <main>
          <FileUpload
            label="Import glossaries"
            description="Upload up to 2 UTF-8 text files (max 50 bytes each)."
            accept=".txt,text/plain"
            maxFiles={2}
            maxSize={50}
            files={entries}
            onFilesAdded={(accepted) => {
              setEntries((prev) => [
                ...prev,
                ...accepted.map((file, idx) => ({
                  id: `added-${String(prev.length + idx)}`,
                  file,
                  status: "ready" as const,
                })),
              ]);
            }}
            onRemove={(id) => {
              onRemove(id);
              setEntries((prev) => prev.filter((item) => item.id !== id));
            }}
          />
        </main>
      );
    }

    const { container, rerender } = render(
      <GiwaProvider locale="en">
        <UploadHarness />
      </GiwaProvider>,
    );

    expect(screen.getByRole("button", { name: "Choose files" })).toBeInTheDocument();
    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).toBeInstanceOf(HTMLInputElement);
    if (!(fileInput instanceof HTMLInputElement)) return;

    // Upload 1 valid file + 1 oversized file + 1 overflow file (maxFiles=2 with 1 existing)
    const goodFile = new File(["ok"], "glossary.txt", { type: "text/plain" });
    const overflowFile = new File(["extra"], "extra.txt", { type: "text/plain" });
    const largeFile = new File(["x".repeat(80)], "huge.txt", { type: "text/plain" });
    const badTypeFile = new File(["%PDF"], "doc.pdf", { type: "application/pdf" });

    fireEvent.change(fileInput, {
      target: { files: [goodFile, largeFile, overflowFile] },
    });

    expect(await screen.findByText("glossary.txt")).toBeInTheDocument();
    expect(screen.queryByText("extra.txt")).not.toBeInTheDocument();
    expect(screen.getByText(/File exceeds the maximum allowed size/)).toBeInTheDocument();
    expect(screen.getByText(/Maximum number of files reached/)).toBeInTheDocument();

    // Remove accepted file cleanly
    await user.click(screen.getByRole("button", { name: "Remove glossary.txt" }));
    expect(onRemove).toHaveBeenCalledWith("added-1");

    // Drag and drop validates accept rules via useDropzone
    const dropzone = container.querySelector(".giwa-file-upload__dropzone");
    expect(dropzone).toBeInstanceOf(HTMLDivElement);
    if (!(dropzone instanceof HTMLDivElement)) return;
    fireEvent.drop(dropzone, {
      dataTransfer: {
        types: ["Files"],
        files: [badTypeFile, largeFile],
      },
    });
    expect(screen.getByText(/File type is not supported/)).toBeInTheDocument();
    expect(screen.getByText(/File exceeds the maximum allowed size/)).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    // Verify Korean rejection and labels
    rerender(
      <GiwaProvider locale="ko">
        <UploadHarness />
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "파일 선택" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "existing.txt 삭제" })).toBeInTheDocument();
    expect(screen.getByText(/허용된 최대 파일 크기를 초과했습니다/)).toBeInTheDocument();
    expect(screen.getByText(/지원되지 않는 파일 형식입니다/)).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });
});

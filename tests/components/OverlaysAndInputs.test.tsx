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
      errors,
      submitLabel,
      cancelLabel,
      submitVariant = "primary",
    }: {
      pending?: boolean;
      errorSummary?: string;
      errors?: Record<string, string>;
      submitLabel?: string;
      cancelLabel?: string;
      submitVariant?: "primary" | "critical";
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
            errors={errors}
            submitLabel={submitLabel}
            cancelLabel={cancelLabel}
            submitVariant={submitVariant}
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

    // Reopen and verify non-pending backdrop click dismisses via pointerdown+click
    await user.click(openBtn);
    const backdropDismissDialog = await screen.findByRole("dialog", { name: "Edit translation" });
    await user.click(backdropDismissDialog);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Submit form succeeds
    await user.click(openBtn);
    await screen.findByRole("dialog", { name: "Edit translation" });
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmitted).toHaveBeenCalledWith("Sunday Sermon");

    // Reopen with Form.Summary server error + custom labels + critical variant
    await user.click(openBtn);
    rerender(
      <GiwaProvider locale="en">
        <FormDialogHarness
          errors={{ title: "Title cannot contain profanity" }}
          submitLabel="Archive entry"
          cancelLabel="Keep entry"
          submitVariant="critical"
        />
      </GiwaProvider>,
    );
    const customDialog = await screen.findByRole("dialog", { name: "Edit translation" });
    const criticalSubmit = within(customDialog).getByRole("button", { name: "Archive entry" });
    expect(criticalSubmit).toBeInTheDocument();
    expect(criticalSubmit).toHaveAttribute("data-button-variant", "critical");
    expect(within(customDialog).getByRole("button", { name: "Keep entry" })).toBeInTheDocument();
    expect(
      within(customDialog).getAllByText(/Title cannot contain profanity/).length,
    ).toBeGreaterThanOrEqual(1);

    // Reopen in pending + errorSummary mode in Korean: Escape, user.click backdrop, Cancel, and submit blocked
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
    await user.click(koDialog);
    const submitCallsBefore = onSubmitted.mock.calls.length;
    const form = koDialog.querySelector("form");
    expect(form).toBeInstanceOf(HTMLFormElement);
    if (form) fireEvent.submit(form);
    expect(onSubmitted).toHaveBeenCalledTimes(submitCallsBefore);
    expect(screen.getByRole("dialog", { name: "Edit translation" })).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("switches ResponsiveSheet between Drawer and BottomSheet presentations with auto matchMedia, ref/data-test forwarding, Escape focus restore, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    let narrowMatches = false;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: narrowMatches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      let latestSheetEl: HTMLDialogElement | null = null;

      function SheetHarness({
        presentation,
        closeLabel,
      }: {
        presentation: "auto" | "drawer" | "sheet";
        closeLabel?: string;
      }) {
        const [open, setOpen] = useState(false);
        const triggerRef = useRef<HTMLButtonElement>(null);
        return (
          <main>
            <Button.Root ref={triggerRef} type="button" onClick={() => setOpen(true)}>
              Inspect row
            </Button.Root>
            <ResponsiveSheet
              ref={(node) => {
                latestSheetEl = node;
              }}
              data-test="ok"
              open={open}
              onOpenChange={setOpen}
              restoreFocusRef={triggerRef}
              presentation={presentation}
              narrowWidth={640}
              side="start"
              closeLabel={closeLabel}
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
          <SheetHarness presentation="auto" closeLabel="Dismiss panel" />
        </GiwaProvider>,
      );

      const openBtn = screen.getByRole("button", { name: "Inspect row" });
      await user.click(openBtn);

      const autoDrawer = await screen.findByRole("dialog", { name: "Inspection details" });
      expect(autoDrawer).toHaveAttribute("data-giwa-presentation", "drawer");
      expect(autoDrawer).toHaveAttribute("data-test", "ok");
      expect(latestSheetEl).toBe(autoDrawer);
      expect(within(autoDrawer).getByRole("button", { name: "Dismiss panel" })).toBeInTheDocument();
      expect((await axe.run(container)).violations).toHaveLength(0);

      // Escape closes and restores focus
      await user.keyboard("{Escape}");
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(openBtn).toHaveFocus();

      // Reopen in narrow auto matchMedia -> switches to BottomSheet in Korean
      narrowMatches = true;
      await user.click(openBtn);
      rerender(
        <GiwaProvider locale="ko">
          <SheetHarness presentation="auto" />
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
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("supports Combobox single/multiple selection, sheet/auto presentation, ko localization, async/create sheet labels, description/errorMessage, empty status, and 0 console warnings or axe violations", async () => {
    const user = userEvent.setup();
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const originalMatchMedia = window.matchMedia;
    let narrowMatches = false;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: narrowMatches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const onSingleChange = vi.fn();
    const onMultiChange = vi.fn();
    const onSheetChange = vi.fn();
    const onAsyncSheetChange = vi.fn();
    const onCreate = vi.fn((label: string) => `created-${label}`);

    let reviewerShouldFail = true;
    const loadReviewerOptions = vi.fn(async (query: string): Promise<readonly ComboboxOption[]> => {
      if (reviewerShouldFail) {
        throw new Error("Directory unreachable");
      }
      const base: ComboboxOption[] = [
        { value: "ko", label: "Korean" },
        { value: "en", label: "English" },
      ];
      return query ? base.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : base;
    });

    let sheetShouldFail = true;
    const loadSheetOptions = vi.fn(async (query: string): Promise<readonly ComboboxOption[]> => {
      if (sheetShouldFail) {
        throw new Error("Directory unreachable");
      }
      const base: ComboboxOption[] = [
        { value: "ko", label: "Korean" },
        { value: "en", label: "English" },
      ];
      return query ? base.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : base;
    });

    const loadKoOptions = vi.fn(async (query: string): Promise<readonly ComboboxOption[]> => {
      const base: ComboboxOption[] = [
        { value: "ko", label: "한국어" },
        { value: "en", label: "영어" },
      ];
      if (!query) return base;
      return base.filter((o) => o.label.includes(query));
    });

    try {
      let comboRefNode: HTMLDivElement | null = null;
      const { container, rerender } = render(
        <GiwaProvider locale="en">
          <main>
            <Combobox
              ref={(node) => {
                comboRefNode = node;
              }}
              data-test="ok"
              label="Target language"
              description="Choose primary translation output language."
              errorMessage="Selection is required"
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
              loadOptions={loadReviewerOptions}
              onValueChange={onMultiChange}
            />
            <Combobox
              label="Mobile locale"
              presentation="sheet"
              allowCreate
              onCreate={(text) => `created-${text}`}
              loadOptions={loadSheetOptions}
              onValueChange={onAsyncSheetChange}
            />
            <Combobox
              label="Adaptive channel"
              presentation="auto"
              triggerLabel="Choose adaptive channel"
              options={[
                { value: "main", label: "Main Sanctuary" },
                { value: "youth", label: "Youth Chapel" },
              ]}
              onValueChange={onSheetChange}
            />
          </main>
        </GiwaProvider>,
      );

      expect(comboRefNode).toBeInstanceOf(HTMLDivElement);
      expect(comboRefNode).toHaveAttribute("data-test", "ok");
      expect(screen.getByRole("combobox", { name: "Adaptive channel" })).toBeInTheDocument();

      // Single select: open, verify description + error, pick option
      const singleInput = screen.getByLabelText("Target language");
      expect(singleInput).toHaveAccessibleDescription(
        /Choose primary translation output language.*Selection is required/,
      );
      await user.click(singleInput);
      const listbox = await screen.findByRole("listbox", { name: "Target language" });
      await user.click(within(listbox).getByRole("option", { name: "Korean" }));
      expect(onSingleChange).toHaveBeenCalledWith("ko");

      // Creatable + async combobox in sheet presentation displays labels (not raw value IDs)
      const mobileTrigger = screen.getByRole("button", { name: /Mobile locale/ });
      await user.click(mobileTrigger);
      const sheetDialog = await screen.findByRole("dialog", { name: "Mobile locale" });
      const sheetInput = within(sheetDialog).getByRole("combobox", { name: "Mobile locale" });
      await within(sheetDialog).findByText("Directory unreachable");
      sheetShouldFail = false;
      await user.click(within(sheetDialog).getByRole("button", { name: "Try again" }));
      await within(sheetDialog).findByRole("option", { name: "Korean" });
      await user.type(sheetInput, "zzzz");
      expect(
        within(sheetDialog).getByRole("option", { name: 'Create "zzzz"' }),
      ).toBeInTheDocument();
      await user.clear(sheetInput);
      await user.type(sheetInput, "Kor");
      await user.click(within(sheetDialog).getByRole("option", { name: "Korean" }));
      expect(onAsyncSheetChange).toHaveBeenCalledWith("ko");
      await waitFor(() => {
        expect(screen.queryByRole("dialog", { name: "Mobile locale" })).not.toBeInTheDocument();
      });
      expect(mobileTrigger).toHaveTextContent("Korean");

      // Reopen sheet and create "Spanish" -> trigger shows "Spanish" (not "created-Spanish")
      await user.click(mobileTrigger);
      const sheetDialog2 = await screen.findByRole("dialog", { name: "Mobile locale" });
      const sheetInput2 = within(sheetDialog2).getByRole("combobox", { name: "Mobile locale" });
      await user.clear(sheetInput2);
      await user.type(sheetInput2, "Spanish");
      await user.click(within(sheetDialog2).getByRole("option", { name: 'Create "Spanish"' }));
      expect(onAsyncSheetChange).toHaveBeenCalledWith("created-Spanish");
      await waitFor(() => {
        expect(screen.queryByRole("dialog", { name: "Mobile locale" })).not.toBeInTheDocument();
      });
      expect(mobileTrigger).toHaveTextContent("Spanish");

      // Creatable option on desktop popover when typing unmatched string
      await user.clear(singleInput);
      await user.type(singleInput, "Spanish");
      const createOption = await screen.findByRole("option", { name: 'Create "Spanish"' });
      await user.click(createOption);
      expect(onCreate).toHaveBeenCalledWith("Spanish", expect.any(AbortSignal));

      // Async multi-select combobox error state & retry recovery
      const reviewersInput = screen.getByLabelText("Reviewers");
      await user.click(reviewersInput);
      await screen.findByText("Directory unreachable");
      reviewerShouldFail = false;
      await user.click(screen.getByRole("button", { name: "Try again" }));
      const asyncListbox = await screen.findByRole("listbox", { name: "Reviewers" });
      await user.click(within(asyncListbox).getByRole("option", { name: "English" }));
      expect(onMultiChange).toHaveBeenCalledWith(["en"]);
      await user.keyboard("{Escape}");

      expect((await axe.run(container)).violations).toHaveLength(0);

      // Narrow viewport flips presentation="auto" to sheet using triggerLabel + ko strings
      narrowMatches = true;
      let koShouldFail = true;
      rerender(
        <GiwaProvider locale="ko">
          <main key="ko">
            <Combobox
              label="대상 언어"
              allowCreate
              options={[{ value: "ko", label: "한국어" }]}
              onCreate={() => "new-ko"}
            />
            <Combobox
              label="검수 채널"
              presentation="auto"
              triggerLabel="검수 채널 선택"
              loadOptions={async (query) => {
                if (koShouldFail) {
                  throw new Error("네트워크 오류");
                }
                return loadKoOptions(query);
              }}
              onValueChange={onSheetChange}
            />
          </main>
        </GiwaProvider>,
      );

      const koInput = screen.getByPlaceholderText("옵션 검색…");
      await user.type(koInput, "스페인어");
      expect(
        await screen.findByRole("option", { name: '"스페인어" 새로 만들기' }),
      ).toBeInTheDocument();

      const autoTrigger = screen.getByRole("button", { name: "검수 채널 선택" });
      await user.click(autoTrigger);
      const koSheet = await screen.findByRole("dialog", { name: "검수 채널" });
      await within(koSheet).findByText("네트워크 오류");
      koShouldFail = false;
      await user.click(within(koSheet).getByRole("button", { name: "다시 시도" }));
      await within(koSheet).findByRole("option", { name: "한국어" });
      const koSheetInput = within(koSheet).getByRole("combobox", { name: "검수 채널" });
      await user.type(koSheetInput, "없음");
      expect(within(koSheet).getByRole("status")).toHaveTextContent("일치하는 옵션이 없습니다");
      expect((await axe.run(container)).violations).toHaveLength(0);
      await user.click(within(koSheet).getByRole("button", { name: "닫기" }));
      await waitFor(() => {
        expect(screen.queryByRole("dialog", { name: "검수 채널" })).not.toBeInTheDocument();
      });

      expect(warnSpy).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = originalMatchMedia;
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it("supports CommandPalette auto-focus, Home/End/ArrowUp, Shift+Home/End preservation, IME guard, empty group & empty shortcut arrays, Escape restore, and 0 warnings/axe violations", async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onNew = vi.fn();
    const onExport = vi.fn();
    const onDisabled = vi.fn();
    const onHelp = vi.fn();

    const commands = [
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
      {
        id: "blank-group",
        label: "Keyboard help",
        group: "",
        onSelect: onHelp,
      },
    ];

    function PaletteHarness({ shortcut }: { shortcut?: string | readonly string[] | null }) {
      const triggerRef = useRef<HTMLButtonElement>(null);
      return (
        <main>
          <Button.Root ref={triggerRef} type="button">
            Workspace trigger
          </Button.Root>
          <CommandPalette commands={commands} shortcut={shortcut} restoreFocusRef={triggerRef} />
        </main>
      );
    }

    try {
      const { container, rerender } = render(
        <GiwaProvider locale="en">
          <PaletteHarness />
        </GiwaProvider>,
      );

      const anchorBtn = screen.getByRole("button", { name: "Workspace trigger" });
      anchorBtn.focus();

      // Open with Control+K -> input receives automatic initial focus
      await user.keyboard("{Control>}k{/Control}");
      const palette = await screen.findByRole("dialog", { name: "Command palette" });
      const searchInput = within(palette).getByRole("combobox", { name: "Command palette" });
      expect(searchInput).toHaveFocus();
      expect((await axe.run(container)).violations).toHaveLength(0);

      // Shift+End / Shift+Home preserve input text selection instead of jumping active option
      const initialActiveId = searchInput.getAttribute("aria-activedescendant");
      expect(initialActiveId).toBe(within(palette).getByRole("option", { name: /New project/ }).id);
      await user.keyboard("{Shift>}{End}{/Shift}");
      expect(searchInput.getAttribute("aria-activedescendant")).toBe(initialActiveId);
      await user.keyboard("{Shift>}{Home}{/Shift}");
      expect(searchInput.getAttribute("aria-activedescendant")).toBe(initialActiveId);

      // Korean IME composing Enter must NOT trigger selection
      fireEvent.keyDown(searchInput, { key: "Enter", isComposing: true, keyCode: 229 });
      expect(onNew).not.toHaveBeenCalled();

      // End -> last ("Keyboard help"), Home -> first ("New project"), ArrowUp -> wraps to "Keyboard help", ArrowUp again -> "Export CSV"
      await user.keyboard("{End}");
      expect(searchInput).toHaveAttribute(
        "aria-activedescendant",
        within(palette).getByRole("option", { name: /Keyboard help/ }).id,
      );
      await user.keyboard("{Home}");
      expect(searchInput).toHaveAttribute(
        "aria-activedescendant",
        within(palette).getByRole("option", { name: /New project/ }).id,
      );
      await user.keyboard("{ArrowUp}{ArrowUp}{Enter}");
      expect(onExport).toHaveBeenCalledTimes(1);
      expect(onDisabled).not.toHaveBeenCalled();
      expect(onHelp).not.toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(anchorBtn).toHaveFocus();

      // Reopen via Meta+K, close with Escape and confirm focus restored
      await user.keyboard("{Meta>}k{/Meta}");
      await screen.findByRole("dialog", { name: "Command palette" });
      await user.keyboard("{Escape}");
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(anchorBtn).toHaveFocus();

      // shortcut={null} and shortcut={[""]} both disable global hotkey without console.error
      rerender(
        <GiwaProvider locale="ko">
          <PaletteHarness shortcut={null} />
        </GiwaProvider>,
      );
      await user.keyboard("{Control>}k{/Control}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      rerender(
        <GiwaProvider locale="ko">
          <PaletteHarness shortcut={[""]} />
        </GiwaProvider>,
      );
      await user.keyboard("{Control>}k{/Control}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      // Open in Korean via controlled shortcut and verify empty copy
      rerender(
        <GiwaProvider locale="ko">
          <PaletteHarness />
        </GiwaProvider>,
      );
      await user.keyboard("{Meta>}k{/Meta}");
      const koPalette = await screen.findByRole("dialog", { name: "명령 팔레트" });
      const koSearch = within(koPalette).getByRole("combobox", { name: "명령 팔레트" });
      await user.type(koSearch, "zzzz");
      expect(within(koPalette).getByText("일치하는 명령이 없습니다")).toBeInTheDocument();
      expect((await axe.run(container)).violations).toHaveLength(0);
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("handles FileUpload valid uploads, minSize/maxSize/maxFiles/accept rejections, onReject, uploading progress, disabled mode, alert clearing on remove, and 0 axe violations", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onReject = vi.fn();

    function UploadHarness({ disabled = false }: { disabled?: boolean }) {
      const [entries, setEntries] = useState<FileUploadEntry[]>([
        {
          id: "existing-1",
          file: new File(["seed"], "existing.txt", { type: "text/plain" }),
          status: "uploading",
          progress: 45,
        },
      ]);

      return (
        <main>
          <FileUpload
            label="Import glossaries"
            description="Upload up to 2 UTF-8 text files (5–50 bytes each)."
            accept=".txt,text/plain"
            maxFiles={2}
            minSize={5}
            maxSize={50}
            disabled={disabled}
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
            onReject={onReject}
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
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "45");
    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).toBeInstanceOf(HTMLInputElement);
    if (!(fileInput instanceof HTMLInputElement)) return;

    // Upload 1 valid file + 1 too-small file + 1 oversized file + 1 overflow file
    const goodFile = new File(["valid-bytes"], "glossary.txt", { type: "text/plain" });
    const tinyFile = new File(["ok"], "tiny.txt", { type: "text/plain" });
    const overflowFile = new File(["extra-bytes"], "extra.txt", { type: "text/plain" });
    const largeFile = new File(["x".repeat(80)], "huge.txt", { type: "text/plain" });
    const badTypeFile = new File(["%PDF-1.7"], "doc.pdf", { type: "application/pdf" });

    fireEvent.change(fileInput, {
      target: { files: [goodFile, tinyFile, largeFile, overflowFile] },
    });

    expect(await screen.findByText("glossary.txt")).toBeInTheDocument();
    expect(screen.queryByText("extra.txt")).not.toBeInTheDocument();
    expect(screen.getByText(/File is smaller than the minimum allowed size/)).toBeInTheDocument();
    expect(screen.getByText(/File exceeds the maximum allowed size/)).toBeInTheDocument();
    expect(screen.getByText(/Maximum number of files reached/)).toBeInTheDocument();
    expect(onReject).toHaveBeenCalled();

    // Remove accepted file clears stale rejection alert
    await user.click(screen.getByRole("button", { name: "Remove glossary.txt" }));
    expect(onRemove).toHaveBeenCalledWith("added-1");
    expect(
      screen.queryByText(/File is smaller than the minimum allowed size/),
    ).not.toBeInTheDocument();

    // Drag and drop validates accept rules via useDropzone
    const dropzone = container.querySelector(".giwa-file-upload__dropzone");
    expect(dropzone).toBeInstanceOf(HTMLDivElement);
    if (!(dropzone instanceof HTMLDivElement)) return;
    fireEvent.drop(dropzone, {
      dataTransfer: {
        types: ["Files"],
        files: [badTypeFile, tinyFile, largeFile],
      },
    });
    expect(screen.getByText(/File type is not supported/)).toBeInTheDocument();
    expect(screen.getByText(/File is smaller than the minimum allowed size/)).toBeInTheDocument();
    expect(screen.getByText(/File exceeds the maximum allowed size/)).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);

    // Disabled state disables both browse and attachment remove buttons
    rerender(
      <GiwaProvider locale="ko">
        <UploadHarness disabled />
      </GiwaProvider>,
    );
    expect(screen.getByRole("button", { name: "파일 선택" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "existing.txt 삭제" })).toBeDisabled();
    expect(screen.getByText(/허용된 최소 파일 크기보다 작습니다/)).toBeInTheDocument();
    expect(screen.getByText(/허용된 최대 파일 크기를 초과했습니다/)).toBeInTheDocument();
    expect(screen.getByText(/지원되지 않는 파일 형식입니다/)).toBeInTheDocument();
    expect((await axe.run(container)).violations).toHaveLength(0);
  });
});

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vite-plus/test";
import {
  Button,
  Checkbox,
  Form,
  FormActions,
  FormField,
  GiwaProvider,
  NumberInput,
  OptionList,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Textarea,
  TextInput,
  ToggleGroup,
  type SliderRangeValue,
} from "../../src/index";

describe("Wave 2 Form Controls (Form, TextInput, Textarea, Select, NumberInput, Checkbox, Switch, RadioGroup, Slider, ToggleGroup, OptionList)", () => {
  let consoleErrorSpy: MockInstance<typeof console.error>;
  let consoleWarnSpy: MockInstance<typeof console.warn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, "error");
    consoleWarnSpy = vi.spyOn(console, "warn");
  });

  afterEach(() => {
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(consoleWarnSpy).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it("supports Form showSummary, custom renderSummary, server errors, reset, and FormField no-double-shell inputs without axe violations", async () => {
    const user = userEvent.setup();
    const formRef = createRef<HTMLFormElement>();
    const inputRef = createRef<HTMLInputElement>();
    const textareaRef = createRef<HTMLTextAreaElement>();
    const onSubmit = vi.fn();

    function FormHarness() {
      const [term, setTerm] = useState("");
      const [notes, setNotes] = useState("Notes");
      const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

      return (
        <GiwaProvider locale="en">
          <main>
            <Form
              ref={formRef}
              showSummary
              summaryTitle="Please fix form errors"
              renderSummary={(fields) => (
                <ul data-testid="custom-summary">
                  {fields.map((field) => (
                    <li
                      key={field.name ?? field.label}
                    >{`${field.label}: ${field.error.message}`}</li>
                  ))}
                </ul>
              )}
              errors={serverErrors}
              onSubmit={(event) => {
                event.preventDefault();
                onSubmit(term);
                if (term === "duplicate") {
                  setServerErrors({ term: "Term already exists" });
                } else {
                  setServerErrors({});
                }
              }}
              onReset={() => {
                setTerm("");
                setNotes("");
                setServerErrors({});
              }}
            >
              <FormField label="Glossary term" name="term" autoError>
                <TextInput
                  ref={inputRef}
                  value={term}
                  onValueChange={setTerm}
                  maxLength={40}
                  showCounter
                  required
                />
              </FormField>
              <FormField label="Translation notes" name="notes">
                <Textarea
                  ref={textareaRef}
                  value={notes}
                  onValueChange={setNotes}
                  rows={3}
                  maxLength={120}
                  showCounter
                />
              </FormField>
              <FormField label="Field read-only preview" name="preview">
                <TextInput value="readonly-demo" />
              </FormField>
              <FormActions
                secondary={
                  <Button type="reset" variant="secondary">
                    Reset
                  </Button>
                }
                primary={
                  <Button type="submit" variant="primary">
                    Save entry
                  </Button>
                }
              />
            </Form>
            <TextInput
              aria-label="Standalone quick filter"
              shellClassName="standalone-filter-shell"
              prefix="Filter:"
              value={term}
              onValueChange={setTerm}
            />
            <TextInput aria-label="Standalone read-only preview" value="readonly-demo" />
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<FormHarness />);

    expect(formRef.current).toBeInstanceOf(HTMLFormElement);
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(screen.getByLabelText("Field read-only preview")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Standalone read-only preview")).toHaveAttribute("readonly");

    // No double FieldShell inside FormField; standalone renders two shells.
    expect(container.querySelectorAll(".giwa-field-shell")).toHaveLength(2);
    expect(container.querySelector(".standalone-filter-shell")).toBeInTheDocument();

    // Submitting with empty required field renders Form.Summary (via renderSummary) + inline error
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    await waitFor(() => {
      expect(screen.getByText("Please fix form errors")).toBeInTheDocument();
      expect(screen.getByTestId("custom-summary")).toHaveTextContent(
        "Glossary term: This field is required",
      );
    });
    expect(onSubmit).not.toHaveBeenCalled();

    // Server error displays under field and in Form.Summary after server reply
    await user.type(screen.getByLabelText("Glossary term"), "duplicate");
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    await waitFor(() => {
      expect(screen.getByTestId("custom-summary")).toHaveTextContent(
        "Glossary term: Term already exists",
      );
      expect(screen.getByText("Term already exists")).toBeInTheDocument();
    });
    expect(onSubmit).toHaveBeenCalledWith("duplicate");

    // Reset clears summary & errors
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => {
      expect(screen.queryByText("Please fix form errors")).not.toBeInTheDocument();
      expect(screen.queryByText("Term already exists")).not.toBeInTheDocument();
    });

    // Filling valid unique term submits cleanly
    await user.type(screen.getByLabelText("Glossary term"), "Grace");
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    expect(onSubmit).toHaveBeenCalledWith("Grace");

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("propagates StandaloneFieldProps (disabled, name, id, invalid, customValidity, shellClassName) cleanly from child controls inside FormField", async () => {
    const user = userEvent.setup();
    const submittedData: Array<Record<string, FormDataEntryValue | null>> = [];
    const onBlockedChange = vi.fn();

    function WrappedSelect() {
      return (
        <Select
          name="wrappedRole"
          disabled
          value="viewer"
          onValueChange={onBlockedChange}
          options={[{ value: "viewer", label: "Viewer" }]}
        />
      );
    }

    function NestedPropsHarness() {
      const [role, setRole] = useState("editor");
      const [note, setNote] = useState("abc");
      const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

      return (
        <GiwaProvider locale="en">
          <main>
            <Form
              errors={serverErrors}
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                submittedData.push({
                  role: data.get("role"),
                  blockedRole: data.get("blockedRole"),
                  wrappedRole: data.get("wrappedRole"),
                  blockedText: data.get("blockedText"),
                  notes: data.get("overrideNotes"),
                });
                if (role === "invalid-role") {
                  setServerErrors({ role: "Role is suspended" });
                }
              }}
            >
              <FormField label="Active role" autoError>
                <Select
                  name="role"
                  value={role}
                  onValueChange={setRole}
                  options={[
                    { value: "editor", label: "Editor" },
                    { value: "invalid-role", label: "Suspended role" },
                  ]}
                />
              </FormField>

              <FormField label="Disabled select">
                <Select
                  name="blockedRole"
                  disabled
                  required
                  value="user"
                  onValueChange={onBlockedChange}
                  options={[{ value: "user", label: "User" }]}
                />
              </FormField>

              <FormField label="Wrapped disabled select">
                <WrappedSelect />
              </FormField>

              <FormField label="Disabled text">
                <TextInput
                  name="blockedText"
                  disabled
                  value="locked"
                  onValueChange={onBlockedChange}
                />
              </FormField>

              <FormField label="Child id and customValidity" name="fallbackName" autoError>
                <Textarea
                  id="custom-ta-id"
                  name="overrideNotes"
                  invalid
                  customValidity={note.length < 4 ? "Note must be longer" : ""}
                  shellClassName="nested-ta-shell"
                  value={note}
                  onValueChange={setNote}
                />
              </FormField>

              <FormActions
                primary={
                  <Button type="submit" variant="primary">
                    Submit nested
                  </Button>
                }
              />
            </Form>
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<NestedPropsHarness />);

    const activeSelect = screen.getByLabelText("Active role");
    expect(activeSelect).toHaveAttribute("name", "role");

    const disabledSelect = screen.getByLabelText("Disabled select");
    expect(disabledSelect).toBeDisabled();
    expect(disabledSelect).toHaveAttribute("name", "blockedRole");
    expect(disabledSelect.closest("[data-disabled]")).toBeInTheDocument();

    const wrappedSelect = screen.getByLabelText("Wrapped disabled select");
    expect(wrappedSelect).toBeDisabled();
    expect(wrappedSelect).toHaveAttribute("name", "wrappedRole");

    const disabledText = screen.getByLabelText("Disabled text");
    expect(disabledText).toBeDisabled();
    expect(disabledText).not.toHaveAttribute("readonly");
    expect(disabledText).toHaveAttribute("name", "blockedText");
    expect(disabledText.closest("[data-disabled]")).toBeInTheDocument();

    // Child id, overridden name, shellClassName, invalid, and customValidity propagate cleanly
    const customTa = screen.getByLabelText("Child id and customValidity");
    expect(customTa).toHaveAttribute("id", "custom-ta-id");
    expect(customTa).toHaveAttribute("name", "overrideNotes");
    expect(customTa).toHaveAttribute("aria-invalid", "true");
    const customShell = container.querySelector(".nested-ta-shell");
    expect(customShell).toBeInTheDocument();
    expect(customShell).toHaveAttribute("data-invalid");

    // Tabbing skips natively disabled controls inside FormField
    activeSelect.focus();
    await user.tab();
    expect(customTa).toHaveFocus();

    // customValidity blocks submit and displays its message
    await user.click(screen.getByRole("button", { name: "Submit nested" }));
    await waitFor(() => {
      expect(screen.getByText("Note must be longer")).toBeInTheDocument();
    });
    expect(submittedData).toHaveLength(0);

    // Fix note length & select server-rejected role; disabled controls are omitted from FormData & required checks
    await user.type(customTa, "d");
    await user.selectOptions(activeSelect, "invalid-role");
    await user.click(screen.getByRole("button", { name: "Submit nested" }));

    await waitFor(() => {
      expect(screen.getByText("Role is suspended")).toBeInTheDocument();
    });
    expect(submittedData).toEqual([
      {
        role: "invalid-role",
        blockedRole: null,
        wrappedRole: null,
        blockedText: null,
        notes: "abcd",
      },
    ]);
    expect(onBlockedChange).not.toHaveBeenCalled();

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders Select (grouped options + placeholder and children) and NumberInput with locale formatting, keyboard stepping, and stepButtons", async () => {
    const user = userEvent.setup();
    const selectRef = createRef<HTMLSelectElement>();
    const numberRef = createRef<HTMLInputElement>();

    function InputsHarness() {
      const [lang, setLang] = useState("");
      const [custom, setCustom] = useState("a");
      const [limit, setLimit] = useState<number | null>(2);
      const [amount, setAmount] = useState<number | null>(1234.5);

      return (
        <GiwaProvider locale="en">
          <main>
            <FormField label="Target language" name="lang">
              <Select
                ref={selectRef}
                value={lang}
                onValueChange={setLang}
                placeholder="Choose language"
                options={[
                  { value: "ko", label: "Korean", group: "Primary" },
                  { value: "en", label: "English", group: "Primary" },
                  { value: "fr", label: "French", disabled: true },
                ]}
              />
            </FormField>
            <Select
              aria-label="Custom select"
              shellClassName="custom-select-shell"
              value={custom}
              onValueChange={setCustom}
            >
              <option value="a">Alpha</option>
              <option value="b">Beta</option>
            </Select>
            <div data-testid="stepper-box">
              <NumberInput
                ref={numberRef}
                aria-label="Slide limit"
                leadingIcon={<span aria-hidden="true">#</span>}
                prefix="Max"
                suffix="slides"
                value={limit}
                onValueChange={setLimit}
                min={1}
                max={5}
                step={1}
                stepButtons
              />
            </div>
            <NumberInput
              aria-label="Provider formatted number"
              value={amount}
              onValueChange={setAmount}
              formatOptions={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
            />
            <NumberInput
              aria-label="Explicit German formatted number"
              locale="de-DE"
              value={amount}
              onValueChange={setAmount}
              formatOptions={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
            />
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<InputsHarness />);

    expect(selectRef.current).toBeInstanceOf(HTMLSelectElement);
    expect(numberRef.current).toBeInstanceOf(HTMLInputElement);
    expect(container.querySelector(".custom-select-shell")).toBeInTheDocument();

    const groupedSelect = screen.getByLabelText("Target language");
    const placeholderOption = within(groupedSelect).getByRole("option", {
      name: "Choose language",
    });
    expect(placeholderOption).toBeDisabled();
    expect(groupedSelect.querySelector("optgroup[label='Primary']")).toBeInTheDocument();

    await user.selectOptions(groupedSelect, "ko");
    expect(groupedSelect).toHaveValue("ko");

    const customSelect = screen.getByLabelText("Custom select");
    await user.selectOptions(customSelect, "b");
    expect(customSelect).toHaveValue("b");

    // Stepper buttons & keyboard ArrowUp/ArrowDown
    const stepperBox = screen.getByTestId("stepper-box");
    expect(within(stepperBox).getByText("Max")).toBeInTheDocument();
    expect(within(stepperBox).getByText("slides")).toBeInTheDocument();
    const stepButtons = within(stepperBox).getAllByRole("button");
    expect(stepButtons).toHaveLength(2);
    const numInput = screen.getByLabelText("Slide limit");
    expect(numInput).toHaveAttribute("aria-valuenow", "2");

    await user.click(stepButtons[1]!);
    expect(numInput).toHaveAttribute("aria-valuenow", "3");
    await user.click(stepButtons[0]!);
    expect(numInput).toHaveAttribute("aria-valuenow", "2");

    numInput.focus();
    await user.keyboard("{ArrowUp}");
    expect(numInput).toHaveAttribute("aria-valuenow", "3");
    await user.keyboard("{ArrowDown}");
    expect(numInput).toHaveAttribute("aria-valuenow", "2");

    // Locale default ("en") vs explicit locale override ("de-DE")
    expect(screen.getByLabelText("Provider formatted number")).toHaveValue("1,234.5");
    expect(screen.getByLabelText("Explicit German formatted number")).toHaveValue("1.234,5");

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("wires Checkbox (indeterminate + external/falsy description + Space) and Switch (toggle + external/falsy description + Space)", async () => {
    const user = userEvent.setup();
    const checkboxRef = createRef<HTMLInputElement>();
    const switchRef = createRef<HTMLInputElement>();

    function SelectionHarness() {
      const [checked, setChecked] = useState(false);
      const [enabled, setEnabled] = useState(false);

      return (
        <GiwaProvider locale="en">
          <main>
            <div id="extra-hint">Extra compliance note.</div>
            <Checkbox
              ref={checkboxRef}
              checked={checked}
              onCheckedChange={setChecked}
              indeterminate={!checked}
              aria-describedby="extra-hint"
              description="Applies to archived rooms."
            >
              Archive broadcasts
            </Checkbox>
            <Checkbox description="">Optional checkbox without description</Checkbox>
            <Switch
              ref={switchRef}
              checked={enabled}
              onCheckedChange={setEnabled}
              description="Publishes subtitles immediately."
            >
              Auto-publish captions
            </Switch>
            <Switch description={false}>Optional switch without description</Switch>
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<SelectionHarness />);

    const checkbox = screen.getByRole("checkbox", { name: "Archive broadcasts" });
    expect(checkboxRef.current).toBeInstanceOf(HTMLInputElement);
    expect(checkboxRef.current?.indeterminate).toBe(true);
    expect(checkbox).toHaveAccessibleDescription(
      "Extra compliance note. Applies to archived rooms.",
    );
    expect(checkbox.closest("label")).not.toHaveTextContent("Applies to archived rooms.");

    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();

    const falsyCheckbox = screen.getByRole("checkbox", {
      name: "Optional checkbox without description",
    });
    expect(falsyCheckbox).not.toHaveAttribute("aria-describedby");

    const toggle = screen.getByRole("switch", { name: "Auto-publish captions" });
    expect(switchRef.current).toBeInstanceOf(HTMLInputElement);
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAccessibleDescription("Publishes subtitles immediately.");
    expect(toggle.closest("label")).not.toHaveTextContent("Publishes subtitles immediately.");

    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toBeChecked();

    const falsySwitch = screen.getByRole("switch", {
      name: "Optional switch without description",
    });
    expect(falsySwitch).not.toHaveAttribute("aria-describedby");

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("supports RadioGroup keyboard/empty-label guards, single & range Slider refs/uncontrolled/events, ToggleGroup icon/keyboard, and OptionList with 0 axe violations", async () => {
    const user = userEvent.setup();
    const radioRef = createRef<HTMLDivElement>();
    const singleSliderRef = createRef<HTMLInputElement>();
    const rangeSliderRef = createRef<HTMLDivElement>();
    const toggleRef = createRef<HTMLDivElement>();
    const optionListRef = createRef<HTMLDivElement>();
    const onNativeSliderChange = vi.fn();

    function InteractiveControlsHarness() {
      const [source, setSource] = useState("pulpit");
      const [threshold, setThreshold] = useState(40);
      const [band, setBand] = useState<SliderRangeValue>([20, 80]);
      const [density, setDensity] = useState<string | null>("compact");
      const [channels, setChannels] = useState<string[]>(["captions"]);
      const [scope, setScope] = useState("all");
      const [multiScope, setMultiScope] = useState<string[]>(["terms"]);

      return (
        <GiwaProvider locale="en">
          <main>
            <RadioGroup
              ref={radioRef}
              label="Audio source"
              description="Select the active audio input."
              value={source}
              onValueChange={(next) => {
                if (next) setSource(next);
              }}
              options={[
                { value: "pulpit", label: "Pulpit mic" },
                { value: "board", label: "Main soundboard" },
              ]}
            />
            <RadioGroup
              aria-label="Backup mic"
              description={false}
              options={[{ value: "none", label: "None" }]}
            />

            <Slider
              ref={singleSliderRef}
              aria-label="Confidence threshold"
              min={0}
              max={100}
              value={threshold}
              onChange={onNativeSliderChange}
              onValueChange={setThreshold}
            />
            <span data-testid="single-slider-val">{threshold}</span>

            <Slider aria-label="Default volume" min={0} max={100} defaultValue={55} />

            <Slider
              ref={rangeSliderRef}
              mode="range"
              min={0}
              max={100}
              startLabel="Minimum confidence"
              endLabel="Maximum confidence"
              value={band}
              onValueChange={setBand}
            />
            <span data-testid="range-slider-val">
              {band[0]}-{band[1]}
            </span>

            <ToggleGroup
              ref={toggleRef}
              aria-label="Density"
              value={density}
              onValueChange={setDensity}
              items={[
                { value: "compact", label: <span>Compact</span> },
                { value: "comfortable", label: <span>Comfortable</span> },
                { value: "cozy", icon: <span aria-hidden="true">+</span>, label: "Cozy" },
                {
                  value: "icon",
                  icon: <span aria-hidden="true">*</span>,
                  "aria-label": "Dense icon",
                },
              ]}
            />

            <ToggleGroup
              aria-label="Output channels"
              selectionMode="multiple"
              value={channels}
              onValueChange={setChannels}
              items={[
                { value: "captions", label: "Captions" },
                { value: "audio", label: "Audio" },
              ]}
            />

            <OptionList
              ref={optionListRef}
              aria-label="Collection scope"
              selectionMode="single"
              value={scope}
              onValueChange={setScope}
              options={[
                { value: "all", label: "All records", detail: "Sermons + glossary" },
                { value: "terms", label: "Glossary terms", detail: "Approved terms" },
              ]}
            />

            <OptionList
              aria-label="Extra scopes"
              selectionMode="multiple"
              value={multiScope}
              onValueChange={setMultiScope}
              options={[
                { value: "terms", label: "Terms" },
                { value: "notes", label: "Notes", detail: "" },
              ]}
            />
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<InteractiveControlsHarness />);

    expect(radioRef.current).toBeInstanceOf(HTMLElement);
    expect(singleSliderRef.current).toBeInstanceOf(HTMLInputElement);
    expect(rangeSliderRef.current).toBeInstanceOf(HTMLElement);
    expect(toggleRef.current).toBeInstanceOf(HTMLElement);
    expect(optionListRef.current).toBeInstanceOf(HTMLElement);

    // RadioGroup label + description + falsy description + Arrow key change
    const radioGroup = screen.getByRole("radiogroup", { name: "Audio source" });
    expect(radioGroup).toHaveAccessibleDescription("Select the active audio input.");
    expect(screen.getByRole("radiogroup", { name: "Backup mic" })).not.toHaveAttribute(
      "aria-describedby",
    );
    const pulpitRadio = screen.getByRole("radio", { name: "Pulpit mic" });
    pulpitRadio.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Main soundboard" })).toBeChecked();

    // Slider single + range + uncontrolled defaultValue + onChange chaining
    const singleSlider = screen.getByRole("slider", { name: "Confidence threshold" });
    fireEvent.change(singleSlider, { target: { value: "75" } });
    expect(onNativeSliderChange).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("single-slider-val")).toHaveTextContent("75");

    expect(screen.getByRole("slider", { name: "Default volume" })).toHaveValue("55");

    const minSlider = screen.getByRole("slider", { name: "Minimum confidence" });
    fireEvent.change(minSlider, { target: { value: "35" } });
    expect(screen.getByTestId("range-slider-val")).toHaveTextContent("35-80");

    // ToggleGroup single + icon-only item + keyboard Space + multiple
    const compactBtn = screen.getByRole("button", { name: "Compact" });
    expect(compactBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Comfortable" }));
    expect(screen.getByRole("button", { name: "Comfortable" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const iconBtn = screen.getByRole("button", { name: "Dense icon" });
    iconBtn.focus();
    await user.keyboard(" ");
    expect(iconBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Audio" }));
    expect(screen.getByRole("button", { name: "Captions" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Audio" })).toHaveAttribute("aria-pressed", "true");

    // OptionList Arrow navigation + detail + single & multiple selection (0 console errors on string options)
    const singleList = screen.getByRole("listbox", { name: "Collection scope" });
    expect(within(singleList).getByText("Sermons + glossary")).toBeInTheDocument();
    singleList.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(within(singleList).getByRole("option", { name: /Glossary terms/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    const multiList = screen.getByRole("listbox", { name: "Extra scopes" });
    await user.click(within(multiList).getByRole("option", { name: "Notes" }));
    expect(within(multiList).getByRole("option", { name: "Terms" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(within(multiList).getByRole("option", { name: "Notes" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    expect((await axe.run(container)).violations).toHaveLength(0);

    // RadioGroup empty label does not leave a dangling aria-labelledby attribute
    const { container: emptyLabelContainer } = render(
      <GiwaProvider locale="en">
        <RadioGroup label="" options={[{ value: "a", label: "Only option" }]} />
      </GiwaProvider>,
    );
    expect(emptyLabelContainer.querySelector("[aria-labelledby]")).toBeNull();
  });
});

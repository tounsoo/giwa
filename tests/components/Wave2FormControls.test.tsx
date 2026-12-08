import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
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
  it("supports Form showSummary, server errors, reset, and FormField no-double-shell inputs without axe violations", async () => {
    const user = userEvent.setup();
    const formRef = createRef<HTMLFormElement>();
    const inputRef = createRef<HTMLInputElement>();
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
    expect(screen.getByLabelText("Field read-only preview")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Standalone read-only preview")).toHaveAttribute("readonly");

    // No double FieldShell inside FormField; standalone renders two shells.
    expect(container.querySelectorAll(".giwa-field-shell")).toHaveLength(2);
    expect(container.querySelector(".standalone-filter-shell")).toBeInTheDocument();

    // Submitting with empty required field renders Form.Summary + inline error and blocks submit
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    await waitFor(() => {
      expect(screen.getByText("Please fix form errors")).toBeInTheDocument();
      expect(screen.getAllByText("This field is required").length).toBeGreaterThanOrEqual(1);
    });
    expect(onSubmit).not.toHaveBeenCalled();

    // Server error displays under field and in Form.Summary after server reply
    await user.type(screen.getByLabelText("Glossary term"), "duplicate");
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    await waitFor(() => {
      expect(screen.getAllByText(/Term already exists/).length).toBeGreaterThanOrEqual(1);
    });
    expect(onSubmit).toHaveBeenCalledWith("duplicate");

    // Reset clears summary & errors
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => {
      expect(screen.queryByText("Please fix form errors")).not.toBeInTheDocument();
      expect(screen.queryByText(/Term already exists/)).not.toBeInTheDocument();
    });

    // Filling valid unique term submits cleanly
    await user.type(screen.getByLabelText("Glossary term"), "Grace");
    await user.click(screen.getByRole("button", { name: "Save entry" }));
    expect(onSubmit).toHaveBeenCalledWith("Grace");

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("renders Select (grouped options + placeholder and children) and NumberInput with stepButtons and locale default", async () => {
    const user = userEvent.setup();
    const selectRef = createRef<HTMLSelectElement>();
    const numberRef = createRef<HTMLInputElement>();

    function InputsHarness() {
      const [lang, setLang] = useState("");
      const [custom, setCustom] = useState("a");
      const [limit, setLimit] = useState<number | null>(2);

      return (
        <GiwaProvider locale="ko">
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
                value={limit}
                onValueChange={setLimit}
                min={1}
                max={5}
                step={1}
                stepButtons
              />
            </div>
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

    const stepperBox = screen.getByTestId("stepper-box");
    const stepButtons = within(stepperBox).getAllByRole("button");
    expect(stepButtons).toHaveLength(2);
    const numInput = screen.getByLabelText("Slide limit");
    expect(numInput).toHaveAttribute("aria-valuenow", "2");

    await user.click(stepButtons[1]!);
    expect(numInput).toHaveAttribute("aria-valuenow", "3");
    await user.click(stepButtons[0]!);
    expect(numInput).toHaveAttribute("aria-valuenow", "2");

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("wires Checkbox (indeterminate + external description) and Switch (toggle + external description) outside label", async () => {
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
            <Switch
              ref={switchRef}
              checked={enabled}
              onCheckedChange={setEnabled}
              description="Publishes subtitles immediately."
            >
              Auto-publish captions
            </Switch>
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

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    const toggle = screen.getByRole("switch", { name: "Auto-publish captions" });
    expect(switchRef.current).toBeInstanceOf(HTMLInputElement);
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAccessibleDescription("Publishes subtitles immediately.");
    expect(toggle.closest("label")).not.toHaveTextContent("Publishes subtitles immediately.");

    await user.click(toggle);
    expect(toggle).toBeChecked();

    expect((await axe.run(container)).violations).toHaveLength(0);
  });

  it("supports RadioGroup keyboard navigation, single & range Slider, ToggleGroup, and OptionList with 0 axe violations", async () => {
    const user = userEvent.setup();
    const radioRef = createRef<HTMLDivElement>();
    const toggleRef = createRef<HTMLDivElement>();
    const optionListRef = createRef<HTMLDivElement>();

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

            <Slider
              aria-label="Confidence threshold"
              min={0}
              max={100}
              value={threshold}
              onValueChange={setThreshold}
            />
            <span data-testid="single-slider-val">{threshold}</span>

            <Slider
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
                { value: "notes", label: "Notes" },
              ]}
            />
          </main>
        </GiwaProvider>
      );
    }

    const { container } = render(<InteractiveControlsHarness />);

    expect(radioRef.current).toBeInstanceOf(HTMLElement);
    expect(toggleRef.current).toBeInstanceOf(HTMLElement);
    expect(optionListRef.current).toBeInstanceOf(HTMLElement);

    // RadioGroup label + description + Arrow key change
    const radioGroup = screen.getByRole("radiogroup", { name: "Audio source" });
    expect(radioGroup).toHaveAccessibleDescription("Select the active audio input.");
    const pulpitRadio = screen.getByRole("radio", { name: "Pulpit mic" });
    pulpitRadio.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Main soundboard" })).toBeChecked();

    // Slider single + range
    const singleSlider = screen.getByRole("slider", { name: "Confidence threshold" });
    fireEvent.change(singleSlider, { target: { value: "75" } });
    expect(screen.getByTestId("single-slider-val")).toHaveTextContent("75");

    const minSlider = screen.getByRole("slider", { name: "Minimum confidence" });
    fireEvent.change(minSlider, { target: { value: "35" } });
    expect(screen.getByTestId("range-slider-val")).toHaveTextContent("35-80");

    // ToggleGroup single + multiple (direct children / no Fragment issue)
    const compactBtn = screen.getByRole("button", { name: "Compact" });
    expect(compactBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Comfortable" }));
    expect(screen.getByRole("button", { name: "Comfortable" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Audio" }));
    expect(screen.getByRole("button", { name: "Captions" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Audio" })).toHaveAttribute("aria-pressed", "true");

    // OptionList Arrow navigation + detail + single & multiple selection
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
  });
});

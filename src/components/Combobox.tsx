import {
  Alert,
  BottomSheet,
  Button,
  Description,
  ErrorMessage,
  Field,
  Label,
  OptionList,
  Popover,
  useCombobox,
  type ComboboxCloseReason,
  type ComboboxFilterOptions,
  type ComboboxOption,
} from "@tounsoo/todae";
import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type ComboboxPresentation = "popover" | "sheet" | "auto";

type ComboboxBaseProps = Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "id"> & {
  label: ReactNode;
  placeholder?: string;
  emptyMessage?: string;
  description?: ReactNode;
  errorMessage?: string;
  triggerLabel?: string;
  options?: readonly ComboboxOption[];
  loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly ComboboxOption[]>;
  loadKey?: string | number;
  filterOptions?: ComboboxFilterOptions;
  presentation?: ComboboxPresentation;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: ComboboxCloseReason) => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: (value: string) => void;
  allowCreate?: boolean;
  onCreate?: (label: string, signal: AbortSignal) => string | void | Promise<string | void>;
  createLabel?: (query: string) => string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  children?: never;
};

export type ComboboxSingleProps = ComboboxBaseProps & {
  selectionMode?: "single";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
};

export type ComboboxMultipleProps = ComboboxBaseProps & {
  selectionMode: "multiple";
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
};

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

export function Combobox(props: ComboboxProps) {
  const { strings } = useGiwa();
  const baseId = useId();
  const {
    label,
    placeholder,
    emptyMessage,
    description,
    errorMessage,
    triggerLabel,
    options,
    loadOptions,
    loadKey,
    filterOptions,
    presentation = "popover",
    open,
    defaultOpen,
    onOpenChange,
    inputValue,
    defaultInputValue,
    onInputValueChange,
    allowCreate,
    onCreate,
    createLabel,
    disabled = false,
    required = false,
    id,
    className,
    selectionMode,
    value,
    defaultValue,
    onValueChange,
    ...rest
  } = props;

  const sharedHookOptions = {
    options,
    loadOptions,
    loadKey,
    filterOptions,
    presentation,
    open,
    defaultOpen,
    onOpenChange,
    inputValue,
    defaultInputValue,
    onInputValueChange,
    allowCreate,
    onCreate,
    createLabel: createLabel ?? strings.createOption,
    disabled,
    id,
  };

  const combo = useCombobox(
    selectionMode === "multiple"
      ? {
          ...sharedHookOptions,
          selectionMode: "multiple",
          value: value as readonly string[] | undefined,
          defaultValue: defaultValue as readonly string[] | undefined,
          onValueChange: onValueChange as ((val: string[]) => void) | undefined,
        }
      : {
          ...sharedHookOptions,
          selectionMode: "single",
          value: value as string | null | undefined,
          defaultValue: defaultValue as string | null | undefined,
          onValueChange: onValueChange as ((val: string | null) => void) | undefined,
        },
  );

  const hasDesc = hasSlotContent(description);
  const hasErr = Boolean(errorMessage && errorMessage.trim().length > 0);
  const descId = `${baseId}-desc`;
  const errId = `${baseId}-err`;
  const describedBy =
    [hasDesc ? descId : undefined, hasErr ? errId : undefined].filter(Boolean).join(" ") ||
    undefined;

  const resolvedPlaceholder = placeholder ?? strings.searchOptions;
  const listboxProps = combo.getListboxProps();
  const hideListbox = combo.loading || Boolean(combo.error) || combo.items.length === 0;

  const inputControl =
    combo.selectionMode === "multiple" ? (
      <Field.ChipInput
        {...combo.getChipInputProps()}
        placeholder={resolvedPlaceholder}
        required={required}
        aria-describedby={describedBy}
      />
    ) : (
      <Field.TextInput
        {...combo.getInputProps()}
        placeholder={resolvedPlaceholder}
        required={required}
        aria-describedby={describedBy}
      />
    );

  const labelMap = new Map((options ?? []).map((opt) => [opt.value, opt.label]));
  let sheetTriggerDisplay = resolvedPlaceholder;
  let hasSelectedValue = false;
  if (combo.selectionMode === "multiple") {
    const selectedList = Array.isArray(combo.value) ? combo.value : [];
    if (selectedList.length > 0) {
      hasSelectedValue = true;
      sheetTriggerDisplay = selectedList.map((val) => labelMap.get(val) ?? val).join(", ");
    }
  } else if (typeof combo.value === "string" && combo.value.length > 0) {
    hasSelectedValue = true;
    sheetTriggerDisplay = labelMap.get(combo.value) ?? combo.value;
  }

  const listContent = (
    <>
      {combo.creating ? (
        <div className="giwa-combobox__state">
          <LoadingState variant="dots" inline />
        </div>
      ) : null}
      {combo.createError ? (
        <div className="giwa-combobox__state">
          <Alert.Root tone="critical">
            <Alert.Description>
              {combo.createError instanceof Error && combo.createError.message
                ? combo.createError.message
                : strings.errorTitle}
            </Alert.Description>
          </Alert.Root>
        </div>
      ) : null}
      {combo.loading ? (
        <div className="giwa-combobox__state">
          <LoadingState variant="dots" inline />
        </div>
      ) : combo.error ? (
        <div className="giwa-combobox__state" onMouseDown={(event) => event.preventDefault()}>
          <ErrorState
            description={
              combo.error instanceof Error && combo.error.message
                ? combo.error.message
                : strings.errorTitle
            }
            onRetry={combo.retry}
          />
        </div>
      ) : combo.items.length === 0 ? (
        <div role="status" aria-live="polite" className="giwa-combobox__state">
          <Text textRole="caption" tone="muted">
            {emptyMessage ?? strings.noOptions}
          </Text>
        </div>
      ) : null}
      <OptionList.Root {...listboxProps} hidden={hideListbox} className="giwa-combobox__listbox">
        {combo.items.map((item) => (
          <OptionList.Option key={item.id} {...combo.getOptionProps(item)}>
            {item.kind === "create" ? item.label : item.option.label}
          </OptionList.Option>
        ))}
      </OptionList.Root>
    </>
  );

  const rootClassName = ["giwa-combobox", className].filter(Boolean).join(" ");

  if (combo.isSheet) {
    const { "aria-label": _unusedSheetLabel, ...sheetProps } = combo.getSheetProps();
    const sheetTriggerProps = combo.getTriggerProps({
      variant: "secondary",
      disabled,
      className: "giwa-combobox__sheet-trigger",
      ...(triggerLabel ? { "aria-label": triggerLabel } : {}),
    });

    return (
      <div className={rootClassName} data-giwa-presentation="sheet" {...rest}>
        <Label.Root {...combo.getLabelProps()} className="giwa-combobox__label">
          {label}
        </Label.Root>
        <Button.Root {...sheetTriggerProps} aria-describedby={describedBy}>
          <span
            className={
              hasSelectedValue ? "giwa-combobox__sheet-value" : "giwa-combobox__sheet-placeholder"
            }
          >
            {sheetTriggerDisplay}
          </span>
          <span aria-hidden="true">▾</span>
        </Button.Root>
        {hasDesc ? <Description.Root id={descId}>{description}</Description.Root> : null}
        {hasErr ? <ErrorMessage.Root id={errId}>{errorMessage}</ErrorMessage.Root> : null}
        <BottomSheet.Root {...sheetProps}>
          <BottomSheet.Header>
            <div className="giwa-overlay-header__text">
              <BottomSheet.Title>{label}</BottomSheet.Title>
            </div>
            <BottomSheet.Close type="button" aria-label={strings.close} />
          </BottomSheet.Header>
          <BottomSheet.Body className="giwa-combobox__sheet-body">
            <Field.Root
              {...combo.getAnchorProps()}
              aria-labelledby={combo.ids.label}
              invalid={hasErr || undefined}
              className="giwa-combobox__field"
            >
              {inputControl}
            </Field.Root>
            {listContent}
          </BottomSheet.Body>
        </BottomSheet.Root>
      </div>
    );
  }

  return (
    <div className={rootClassName} data-giwa-presentation="popover" {...rest}>
      <Label.Root {...combo.getLabelProps()} className="giwa-combobox__label">
        {label}
      </Label.Root>
      <Field.Root
        {...combo.getAnchorProps()}
        invalid={hasErr || undefined}
        className="giwa-combobox__field"
      >
        {inputControl}
        <Field.Affix aria-hidden="true">▾</Field.Affix>
      </Field.Root>
      {hasDesc ? <Description.Root id={descId}>{description}</Description.Root> : null}
      {hasErr ? <ErrorMessage.Root id={errId}>{errorMessage}</ErrorMessage.Root> : null}
      <Popover.Root {...combo.getPopoverProps()} className="giwa-combobox__popover">
        {listContent}
      </Popover.Root>
    </div>
  );
}

import {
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
import { useId, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type ComboboxPresentation = "popover" | "sheet" | "auto";

type ComboboxBaseProps = {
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
  className?: string;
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
    props.selectionMode === "multiple"
      ? {
          ...sharedHookOptions,
          selectionMode: "multiple",
          value: props.value,
          defaultValue: props.defaultValue,
          onValueChange: props.onValueChange,
        }
      : {
          ...sharedHookOptions,
          selectionMode: "single",
          value: props.value,
          defaultValue: props.defaultValue,
          onValueChange: props.onValueChange,
        },
  );

  const hasDesc = hasSlotContent(description);
  const hasErr = Boolean(errorMessage && errorMessage.trim().length > 0);
  const descId = `${baseId}-desc`;
  const errId = `${baseId}-err`;
  const describedBy =
    [hasDesc ? descId : undefined, hasErr ? errId : undefined].filter(Boolean).join(" ") ||
    undefined;

  const listboxProps = combo.getListboxProps();
  const triggerAriaLabel = triggerLabel ?? strings.optionsLabel;

  const listContent = combo.loading ? (
    <div className="giwa-combobox__state">
      <LoadingState variant="dots" inline />
    </div>
  ) : combo.error ? (
    <div className="giwa-combobox__state">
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
    <div className="giwa-combobox__state">
      <Text textRole="caption" tone="muted">
        {emptyMessage ?? strings.noOptions}
      </Text>
    </div>
  ) : (
    <OptionList.Root {...listboxProps} className="giwa-combobox__listbox">
      {combo.items.map((item) => (
        <OptionList.Option key={item.id} {...combo.getOptionProps(item)}>
          {item.kind === "create" ? item.label : item.option.label}
        </OptionList.Option>
      ))}
    </OptionList.Root>
  );

  const rootClassName = ["giwa-combobox", className].filter(Boolean).join(" ");

  return (
    <div className={rootClassName}>
      <Label.Root {...combo.getLabelProps()} className="giwa-combobox__label">
        {label}
      </Label.Root>
      <Field.Root
        {...combo.getAnchorProps()}
        invalid={hasErr || undefined}
        className="giwa-combobox__field"
      >
        {combo.selectionMode === "multiple" ? (
          <Field.ChipInput
            {...combo.getChipInputProps()}
            placeholder={placeholder ?? strings.searchOptions}
            required={required}
            aria-describedby={describedBy}
          />
        ) : (
          <Field.TextInput
            {...combo.getInputProps()}
            placeholder={placeholder ?? strings.searchOptions}
            required={required}
            aria-describedby={describedBy}
          />
        )}
        {combo.isSheet ? (
          <Button.Root
            {...combo.getTriggerProps({
              variant: "ghost",
              "aria-label": triggerAriaLabel,
              disabled,
            })}
          >
            <span aria-hidden="true">▾</span>
          </Button.Root>
        ) : (
          <Field.Affix aria-hidden="true">▾</Field.Affix>
        )}
      </Field.Root>
      {hasDesc ? <Description.Root id={descId}>{description}</Description.Root> : null}
      {hasErr ? <ErrorMessage.Root id={errId}>{errorMessage}</ErrorMessage.Root> : null}
      {combo.isSheet ? (
        <BottomSheet.Root {...combo.getSheetProps()}>
          <BottomSheet.Header>
            <BottomSheet.Title>{label}</BottomSheet.Title>
            <BottomSheet.Close type="button" aria-label={strings.close} />
          </BottomSheet.Header>
          <BottomSheet.Body>{listContent}</BottomSheet.Body>
        </BottomSheet.Root>
      ) : (
        <Popover.Root {...combo.getPopoverProps()} className="giwa-combobox__popover">
          {listContent}
        </Popover.Root>
      )}
    </div>
  );
}

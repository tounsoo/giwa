import { Field as TodaeField, type FieldSelectProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { FieldShell, useInsideFormField, type StandaloneFieldProps } from "./fieldShell";
import { hasSlotContent } from "./slots";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly group?: string;
}

type SelectBaseProps = Omit<FieldSelectProps, "children"> &
  StandaloneFieldProps & {
    leadingIcon?: ReactNode;
  };

export type SelectWithOptionsProps = SelectBaseProps & {
  options: readonly SelectOption[];
  placeholder?: string;
  children?: never;
};

export type SelectWithChildrenProps = SelectBaseProps & {
  options?: never;
  placeholder?: never;
  children: ReactNode;
};

export type SelectProps = SelectWithOptionsProps | SelectWithChildrenProps;

function renderGroupedOptions(
  options: readonly SelectOption[],
  placeholder: string | undefined,
): ReactNode {
  const nodes: ReactNode[] = [];
  if (hasSlotContent(placeholder)) {
    nodes.push(
      <option key="__giwa-select-placeholder" value="" disabled>
        {placeholder}
      </option>,
    );
  }

  const groupBuckets = new Map<string, SelectOption[]>();
  const sequence: Array<
    | { readonly kind: "option"; readonly option: SelectOption }
    | { readonly kind: "group"; readonly group: string }
  > = [];

  for (const option of options) {
    if (option.group) {
      let bucket = groupBuckets.get(option.group);
      if (!bucket) {
        bucket = [];
        groupBuckets.set(option.group, bucket);
        sequence.push({ kind: "group", group: option.group });
      }
      bucket.push(option);
    } else {
      sequence.push({ kind: "option", option });
    }
  }

  for (const entry of sequence) {
    if (entry.kind === "option") {
      nodes.push(
        <option
          key={`opt-${entry.option.value}`}
          value={entry.option.value}
          disabled={entry.option.disabled}
        >
          {entry.option.label}
        </option>,
      );
    } else {
      const groupItems = groupBuckets.get(entry.group) ?? [];
      nodes.push(
        <optgroup key={`group-${entry.group}`} label={entry.group}>
          {groupItems.map((item) => (
            <option
              key={`opt-${entry.group}-${item.value}`}
              value={item.value}
              disabled={item.disabled}
            >
              {item.label}
            </option>
          ))}
        </optgroup>,
      );
    }
  }

  return nodes;
}

export function Select(props: SelectProps) {
  const insideFormField = useInsideFormField();
  const {
    id,
    name,
    disabled,
    invalid,
    customValidity,
    shellClassName,
    leadingIcon,
    className,
    "aria-disabled": ariaDisabled,
    "aria-invalid": ariaInvalid,
  } = props;
  const rootClassName = ["giwa-select", className].filter(Boolean).join(" ");

  let selectContent: ReactNode;
  let selectPropsRest: Omit<FieldSelectProps, "children">;

  if (props.options !== undefined) {
    const {
      id: _id,
      name: _name,
      disabled: _disabled,
      invalid: _invalid,
      customValidity: _cv,
      shellClassName: _sc,
      leadingIcon: _li,
      className: _cn,
      "aria-disabled": _ad,
      "aria-invalid": _ai,
      options,
      placeholder,
      children: _c,
      ...rest
    } = props;
    selectContent = renderGroupedOptions(options, placeholder);
    selectPropsRest = rest;
  } else {
    const {
      id: _id,
      name: _name,
      disabled: _disabled,
      invalid: _invalid,
      customValidity: _cv,
      shellClassName: _sc,
      leadingIcon: _li,
      className: _cn,
      "aria-disabled": _ad,
      "aria-invalid": _ai,
      options: _o,
      placeholder: _p,
      children,
      ...rest
    } = props;
    selectContent = children;
    selectPropsRest = rest;
  }

  const selectDisabledInField = Boolean(insideFormField && disabled);
  const selectElement = (
    <TodaeField.Select
      {...selectPropsRest}
      onChange={selectDisabledInField ? undefined : selectPropsRest.onChange}
      onValueChange={selectDisabledInField ? undefined : selectPropsRest.onValueChange}
      aria-disabled={selectDisabledInField ? true : ariaDisabled}
      aria-invalid={insideFormField && invalid ? true : ariaInvalid}
      className={rootClassName}
    >
      {selectContent}
    </TodaeField.Select>
  );

  return (
    <FieldShell
      id={id}
      name={name}
      disabled={disabled}
      invalid={invalid}
      customValidity={customValidity}
      shellClassName={shellClassName}
      leadingIcon={leadingIcon}
    >
      {selectElement}
    </FieldShell>
  );
}

import {
  Field as TodaeField,
  type FieldTextInputProps,
  type FieldTextInputType,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { FieldShell, useInsideFormField, type StandaloneFieldProps } from "./fieldShell";

export type { FieldTextInputType as TextInputType };

export type TextInputProps = FieldTextInputProps &
  StandaloneFieldProps & {
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    prefix?: ReactNode;
    suffix?: ReactNode;
    showCounter?: boolean;
  };

export function TextInput({
  id,
  name,
  disabled,
  invalid,
  customValidity,
  shellClassName,
  leadingIcon,
  trailingIcon,
  prefix,
  suffix,
  showCounter = false,
  readOnly,
  className,
  "aria-disabled": ariaDisabled,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: TextInputProps) {
  const insideFormField = useInsideFormField();
  const rootClassName = ["giwa-text-input", className].filter(Boolean).join(" ");

  const inputElement = insideFormField ? (
    <TodaeField.TextInput
      {...inputProps}
      name={name}
      readOnly={disabled ? true : readOnly}
      aria-disabled={disabled ? true : ariaDisabled}
      aria-invalid={invalid ? true : ariaInvalid}
      className={rootClassName}
    />
  ) : (
    <TodaeField.TextInput
      {...inputProps}
      readOnly={readOnly}
      aria-disabled={ariaDisabled}
      aria-invalid={ariaInvalid}
      className={rootClassName}
    />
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
      trailingIcon={trailingIcon}
      prefix={prefix}
      suffix={suffix}
      showCounter={showCounter}
    >
      {inputElement}
    </FieldShell>
  );
}

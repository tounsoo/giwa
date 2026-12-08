import {
  Field as TodaeField,
  type FieldTextInputProps,
  type FieldTextInputType,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { FieldShell, type StandaloneFieldProps } from "./fieldShell";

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
  className,
  ...inputProps
}: TextInputProps) {
  const rootClassName = ["giwa-text-input", className].filter(Boolean).join(" ");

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
      <TodaeField.TextInput {...inputProps} name={name} className={rootClassName} />
    </FieldShell>
  );
}

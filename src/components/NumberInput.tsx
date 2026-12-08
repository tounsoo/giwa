import {
  Field as TodaeField,
  type FieldNumberInputProps,
  type NumberFormatOptions,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { FieldShell, useInsideFormField, type StandaloneFieldProps } from "./fieldShell";

export type { NumberFormatOptions };

export type NumberInputProps = FieldNumberInputProps &
  StandaloneFieldProps & {
    stepButtons?: boolean;
    leadingIcon?: ReactNode;
    prefix?: ReactNode;
    suffix?: ReactNode;
  };

export function NumberInput({
  id,
  name,
  disabled,
  invalid,
  customValidity,
  shellClassName,
  stepButtons = false,
  leadingIcon,
  prefix,
  suffix,
  locale,
  readOnly,
  className,
  "aria-disabled": ariaDisabled,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: NumberInputProps) {
  const insideFormField = useInsideFormField();
  const { locale: giwaLocale } = useGiwa();
  const resolvedLocale = locale ?? giwaLocale;
  const rootClassName = ["giwa-number-input", className].filter(Boolean).join(" ");

  const numberElement = insideFormField ? (
    <TodaeField.NumberInput
      {...inputProps}
      name={name}
      locale={resolvedLocale}
      readOnly={disabled ? true : readOnly}
      aria-disabled={disabled ? true : ariaDisabled}
      aria-invalid={invalid ? true : ariaInvalid}
      className={rootClassName}
    />
  ) : (
    <TodaeField.NumberInput
      {...inputProps}
      locale={resolvedLocale}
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
      prefix={prefix}
      suffix={suffix}
    >
      {stepButtons ? (
        <>
          <TodaeField.Decrement />
          {numberElement}
          <TodaeField.Increment />
        </>
      ) : (
        numberElement
      )}
    </FieldShell>
  );
}

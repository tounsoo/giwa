import {
  Field as TodaeField,
  type FieldTextareaHighlight,
  type FieldTextareaProps,
} from "@tounsoo/todae";
import { FieldShell, useInsideFormField, type StandaloneFieldProps } from "./fieldShell";

export type { FieldTextareaHighlight as TextareaHighlight };

export type TextareaProps = FieldTextareaProps &
  StandaloneFieldProps & {
    showCounter?: boolean;
  };

export function Textarea({
  id,
  name,
  disabled,
  invalid,
  customValidity,
  shellClassName,
  showCounter = false,
  readOnly,
  className,
  "aria-disabled": ariaDisabled,
  "aria-invalid": ariaInvalid,
  ...textareaProps
}: TextareaProps) {
  const insideFormField = useInsideFormField();
  const rootClassName = ["giwa-textarea", className].filter(Boolean).join(" ");

  const textareaElement = insideFormField ? (
    <TodaeField.Textarea
      {...textareaProps}
      name={name}
      readOnly={disabled ? true : readOnly}
      aria-disabled={disabled ? true : ariaDisabled}
      aria-invalid={invalid ? true : ariaInvalid}
      className={rootClassName}
    />
  ) : (
    <TodaeField.Textarea
      {...textareaProps}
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
      showCounter={showCounter}
    >
      {textareaElement}
    </FieldShell>
  );
}

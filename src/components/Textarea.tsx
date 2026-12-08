import {
  Field as TodaeField,
  type FieldTextareaHighlight,
  type FieldTextareaProps,
} from "@tounsoo/todae";
import { FieldShell, type StandaloneFieldProps } from "./fieldShell";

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
  className,
  ...textareaProps
}: TextareaProps) {
  const rootClassName = ["giwa-textarea", className].filter(Boolean).join(" ");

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
      <TodaeField.Textarea {...textareaProps} name={name} className={rootClassName} />
    </FieldShell>
  );
}

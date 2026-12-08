import { Description, ErrorMessage, Field, Label, type FieldGroupProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { GiwaFieldShellContext } from "./fieldShell";
import { hasSlotContent } from "./slots";

export type FormFieldProps = {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  autoError?: boolean;
  customValidity?: string;
  disabled?: boolean;
  invalid?: boolean;
  name?: string;
  id?: string;
  children: ReactNode;
} & Omit<FieldGroupProps, "children" | "id">;

export function FormField({
  label,
  description,
  error,
  autoError = false,
  customValidity,
  disabled,
  invalid,
  name,
  id,
  children,
  "aria-describedby": ariaDescribedBy,
  ...groupProps
}: FormFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;

  const hasDescription = hasSlotContent(description);
  const hasExplicitError = hasSlotContent(error);
  const describedBy =
    [
      ariaDescribedBy,
      hasDescription ? descriptionId : undefined,
      hasExplicitError ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <Field.Group {...groupProps}>
      <Label.Root htmlFor={fieldId}>{label}</Label.Root>
      <Field.Root
        id={fieldId}
        name={name}
        disabled={disabled}
        invalid={hasExplicitError || invalid}
        customValidity={customValidity}
        aria-describedby={describedBy}
      >
        <GiwaFieldShellContext.Provider value={true}>{children}</GiwaFieldShellContext.Provider>
      </Field.Root>
      {hasDescription ? (
        <Description.Root id={descriptionId}>{description}</Description.Root>
      ) : null}
      {hasExplicitError ? (
        <ErrorMessage.Root id={errorId}>{error}</ErrorMessage.Root>
      ) : autoError ? (
        <ErrorMessage.Root />
      ) : null}
    </Field.Group>
  );
}

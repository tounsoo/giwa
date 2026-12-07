import { Description, ErrorMessage, Field, Label, type FieldGroupProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";

export type FormFieldProps = {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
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

  const hasExplicitError = error !== undefined && error !== null && error !== false;
  const describedBy =
    [
      ariaDescribedBy,
      description !== undefined && description !== null ? descriptionId : undefined,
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
        {children}
      </Field.Root>
      {description !== undefined && description !== null ? (
        <Description.Root id={descriptionId}>{description}</Description.Root>
      ) : null}
      {hasExplicitError ? (
        <ErrorMessage.Root id={errorId}>{error}</ErrorMessage.Root>
      ) : (
        <ErrorMessage.Root />
      )}
    </Field.Group>
  );
}

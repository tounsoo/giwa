import { Description, ErrorMessage, Field, Label, type FieldGroupProps } from "@tounsoo/todae";
import { isValidElement, useCallback, useId, useMemo, useState, type ReactNode } from "react";
import { isRecord } from "../utils/isRecord";
import { GiwaFieldShellContext, type StandaloneFieldProps } from "./fieldShell";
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

function extractDirectChildFieldProps(children: ReactNode): StandaloneFieldProps {
  if (!isValidElement(children) || !isRecord(children.props)) {
    return {};
  }
  const props = children.props;
  return {
    id: typeof props["id"] === "string" ? props["id"] : undefined,
    name: typeof props["name"] === "string" ? props["name"] : undefined,
    disabled: typeof props["disabled"] === "boolean" ? props["disabled"] : undefined,
    invalid: typeof props["invalid"] === "boolean" ? props["invalid"] : undefined,
    customValidity:
      typeof props["customValidity"] === "string" ? props["customValidity"] : undefined,
    shellClassName:
      typeof props["shellClassName"] === "string" ? props["shellClassName"] : undefined,
  };
}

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
  const [childFieldProps, setChildFieldProps] = useState<StandaloneFieldProps>({});

  const registerChildFieldProps = useCallback((next: StandaloneFieldProps) => {
    setChildFieldProps((prev) =>
      prev.id === next.id &&
      prev.name === next.name &&
      prev.disabled === next.disabled &&
      prev.invalid === next.invalid &&
      prev.customValidity === next.customValidity &&
      prev.shellClassName === next.shellClassName
        ? prev
        : next,
    );
  }, []);

  const shellContextValue = useMemo(() => ({ registerChildFieldProps }), [registerChildFieldProps]);

  const directFieldProps = extractDirectChildFieldProps(children);
  const fieldId = id ?? directFieldProps.id ?? childFieldProps.id ?? generatedId;
  const fieldName = directFieldProps.name ?? childFieldProps.name ?? name;
  const fieldDisabled =
    disabled || directFieldProps.disabled || childFieldProps.disabled || undefined;
  const fieldCustomValidity =
    customValidity ?? directFieldProps.customValidity ?? childFieldProps.customValidity;
  const fieldShellClassName =
    [directFieldProps.shellClassName ?? childFieldProps.shellClassName].filter(Boolean).join(" ") ||
    undefined;

  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;

  const hasDescription = hasSlotContent(description);
  const hasExplicitError = hasSlotContent(error);
  const fieldInvalid =
    hasExplicitError || invalid || directFieldProps.invalid || childFieldProps.invalid || undefined;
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
        name={fieldName}
        disabled={fieldDisabled}
        invalid={fieldInvalid}
        customValidity={fieldCustomValidity}
        aria-describedby={describedBy}
        className={fieldShellClassName}
      >
        <GiwaFieldShellContext.Provider value={shellContextValue}>
          {children}
        </GiwaFieldShellContext.Provider>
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

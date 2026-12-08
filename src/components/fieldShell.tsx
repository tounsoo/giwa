import { Field as TodaeField } from "@tounsoo/todae";
import { createContext, useContext, type ReactNode } from "react";
import { hasSlotContent } from "./slots";

export const GiwaFieldShellContext = createContext(false);

export function useInsideFormField(): boolean {
  return useContext(GiwaFieldShellContext);
}

export interface StandaloneFieldProps {
  id?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  customValidity?: string;
  shellClassName?: string;
}

export interface FieldShellProps extends StandaloneFieldProps {
  leadingIcon?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  trailingIcon?: ReactNode;
  showCounter?: boolean;
  children: ReactNode;
}

export function FieldShell({
  id,
  name,
  disabled,
  invalid,
  customValidity,
  shellClassName,
  leadingIcon,
  prefix,
  suffix,
  trailingIcon,
  showCounter = false,
  children,
}: FieldShellProps) {
  const insideFormField = useInsideFormField();
  const hasLeadingIcon = hasSlotContent(leadingIcon);
  const hasPrefix = hasSlotContent(prefix);
  const hasSuffix = hasSlotContent(suffix);
  const hasTrailingIcon = hasSlotContent(trailingIcon);

  const content = (
    <>
      {hasLeadingIcon ? <TodaeField.Icon>{leadingIcon}</TodaeField.Icon> : null}
      {hasPrefix ? <TodaeField.Affix>{prefix}</TodaeField.Affix> : null}
      {children}
      {hasSuffix ? <TodaeField.Affix>{suffix}</TodaeField.Affix> : null}
      {hasTrailingIcon ? <TodaeField.Icon>{trailingIcon}</TodaeField.Icon> : null}
      {showCounter ? <TodaeField.Counter /> : null}
    </>
  );

  if (insideFormField) {
    return content;
  }

  const mergedShellClassName = ["giwa-field-shell", shellClassName].filter(Boolean).join(" ");

  return (
    <TodaeField.Root
      id={id}
      name={name}
      disabled={disabled}
      invalid={invalid}
      customValidity={customValidity}
      className={mergedShellClassName}
    >
      {content}
    </TodaeField.Root>
  );
}

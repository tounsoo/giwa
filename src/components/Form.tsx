import {
  Form as TodaeForm,
  type FormErrors,
  type FormInvalidField,
  type FormRootProps,
} from "@tounsoo/todae";
import type { ReactNode } from "react";

export type { FormErrors, FormInvalidField };

export type FormProps = FormRootProps & {
  showSummary?: boolean;
  summaryTitle?: ReactNode;
  renderSummary?: (fields: readonly FormInvalidField[]) => ReactNode;
};

export function Form({
  showSummary = false,
  summaryTitle,
  renderSummary,
  className,
  children,
  ...props
}: FormProps) {
  const rootClassName = ["giwa-form", className].filter(Boolean).join(" ");

  return (
    <TodaeForm.Root className={rootClassName} {...props}>
      {showSummary ? (
        <TodaeForm.Summary title={summaryTitle}>{renderSummary}</TodaeForm.Summary>
      ) : null}
      {children}
    </TodaeForm.Root>
  );
}

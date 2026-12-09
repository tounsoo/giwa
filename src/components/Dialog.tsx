import {
  Dialog as TodaeDialog,
  type DialogCloseReason,
  type DialogRootProps,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type { DialogCloseReason };

export type DialogProps = Omit<DialogRootProps, "role" | "children" | "title"> & {
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  showCloseButton?: boolean;
  closeLabel?: string;
  children: ReactNode;
  role?: never;
};

export function Dialog({
  title,
  description,
  footer,
  showCloseButton = true,
  closeLabel,
  dismissOnBackdrop = true,
  dismissOnEscape = true,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
  children,
  ...dialogProps
}: DialogProps) {
  const { strings } = useGiwa();
  const rootClassName = ["giwa-dialog", className].filter(Boolean).join(" ");
  const normalizedAriaLabel = ariaLabel?.trim() || undefined;
  const normalizedAriaLabelledBy = ariaLabelledBy?.trim() || undefined;
  const hasTitle = hasSlotContent(title);
  const hasDescription = hasSlotContent(description);

  return (
    <TodaeDialog.Root
      {...dialogProps}
      role="dialog"
      dismissOnBackdrop={dismissOnBackdrop}
      dismissOnEscape={dismissOnEscape}
      {...(normalizedAriaLabel ? { "aria-label": normalizedAriaLabel } : {})}
      {...(normalizedAriaLabelledBy ? { "aria-labelledby": normalizedAriaLabelledBy } : {})}
      className={rootClassName}
    >
      {hasTitle || hasDescription || showCloseButton ? (
        <TodaeDialog.Header>
          {hasTitle || hasDescription ? (
            <div className="giwa-overlay-header__text">
              {hasTitle ? <TodaeDialog.Title>{title}</TodaeDialog.Title> : null}
              {hasDescription ? (
                <TodaeDialog.Description>{description}</TodaeDialog.Description>
              ) : null}
            </div>
          ) : null}
          {showCloseButton ? (
            <TodaeDialog.Close type="button" aria-label={closeLabel?.trim() || strings.close} />
          ) : null}
        </TodaeDialog.Header>
      ) : null}
      <TodaeDialog.Body>{children}</TodaeDialog.Body>
      {hasSlotContent(footer) ? <TodaeDialog.Footer>{footer}</TodaeDialog.Footer> : null}
    </TodaeDialog.Root>
  );
}

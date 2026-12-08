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
  className,
  children,
  ...dialogProps
}: DialogProps) {
  const { strings } = useGiwa();
  const rootClassName = ["giwa-dialog", className].filter(Boolean).join(" ");

  return (
    <TodaeDialog.Root
      {...dialogProps}
      role="dialog"
      dismissOnBackdrop={dismissOnBackdrop}
      dismissOnEscape={dismissOnEscape}
      className={rootClassName}
    >
      <TodaeDialog.Header>
        <div className="giwa-overlay-header__text">
          <TodaeDialog.Title>{title}</TodaeDialog.Title>
          {hasSlotContent(description) ? (
            <TodaeDialog.Description>{description}</TodaeDialog.Description>
          ) : null}
        </div>
        {showCloseButton ? (
          <TodaeDialog.Close
            type="button"
            aria-label={closeLabel?.trim() ? closeLabel : strings.close}
          />
        ) : null}
      </TodaeDialog.Header>
      <TodaeDialog.Body>{children}</TodaeDialog.Body>
      {hasSlotContent(footer) ? <TodaeDialog.Footer>{footer}</TodaeDialog.Footer> : null}
    </TodaeDialog.Root>
  );
}

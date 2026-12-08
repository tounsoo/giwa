import {
  Coachmark as TodaeCoachmark,
  type CoachmarkCloseReason,
  type CoachmarkRootProps,
} from "@tounsoo/todae";
import { useCallback, useState, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type { CoachmarkCloseReason };

export type CoachmarkProps = Omit<CoachmarkRootProps, "children" | "title"> & {
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  showCloseButton?: boolean;
  closeLabel?: string;
  children?: ReactNode;
};

export function Coachmark({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  footer,
  showCloseButton = true,
  closeLabel,
  dismissOnEscape = true,
  dismissOnBackdrop = false,
  arrows = true,
  "aria-label": ariaLabel,
  className,
  children,
  ...rest
}: CoachmarkProps) {
  const { strings } = useGiwa();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  const handleOpenChange = useCallback(
    (nextOpen: boolean, reason: CoachmarkCloseReason) => {
      if (open === undefined) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen, reason);
    },
    [onOpenChange, open],
  );

  const resolvedAriaLabel = ariaLabel?.trim()
    ? ariaLabel
    : typeof title === "string" && title.trim().length > 0
      ? title
      : undefined;
  const resolvedCloseLabel = closeLabel?.trim() ? closeLabel : strings.close;
  const hasTitle = hasSlotContent(title);
  const rootClassName = ["giwa-coachmark", className].filter(Boolean).join(" ");
  const hasFooter = hasSlotContent(footer) || showCloseButton;

  return (
    <TodaeCoachmark.Root
      {...rest}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
      dismissOnEscape={dismissOnEscape}
      dismissOnBackdrop={dismissOnBackdrop}
      arrows={arrows}
      aria-label={resolvedAriaLabel}
      hidden={!isOpen || undefined}
      className={rootClassName}
    >
      {hasTitle ? <TodaeCoachmark.Title>{title}</TodaeCoachmark.Title> : null}
      {hasSlotContent(description) ? (
        <TodaeCoachmark.Description>{description}</TodaeCoachmark.Description>
      ) : null}
      {hasSlotContent(children) ? <div className="giwa-coachmark__body">{children}</div> : null}
      {hasFooter ? (
        <TodaeCoachmark.Footer>
          {footer}
          {showCloseButton ? (
            <TodaeCoachmark.Close>{resolvedCloseLabel}</TodaeCoachmark.Close>
          ) : null}
        </TodaeCoachmark.Footer>
      ) : null}
    </TodaeCoachmark.Root>
  );
}

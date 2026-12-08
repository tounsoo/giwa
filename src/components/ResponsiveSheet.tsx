import {
  BottomSheet,
  Drawer,
  useSheetPresentation,
  type DialogCloseReason,
  type DrawerSide,
  type SheetCloseReason,
  type SheetSnap,
} from "@tounsoo/todae";
import type { ComponentPropsWithRef, ReactNode, RefObject } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type ResponsiveSheetCloseReason = DialogCloseReason | SheetCloseReason;
export type ResponsiveSheetPresentation = "auto" | "drawer" | "sheet";

export type ResponsiveSheetProps = Omit<
  ComponentPropsWithRef<"dialog">,
  "open" | "role" | "children" | "title"
> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: ResponsiveSheetCloseReason) => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  presentation?: ResponsiveSheetPresentation;
  narrowWidth?: number;
  side?: DrawerSide;
  snap?: SheetSnap;
  defaultSnap?: SheetSnap;
  onSnapChange?: (snap: SheetSnap) => void;
  snapPoints?: readonly SheetSnap[];
  dismissOnEscape?: boolean;
  dismissOnBackdrop?: boolean;
  dismissOnDrag?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
  role?: never;
};

export function ResponsiveSheet({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  footer,
  closeLabel,
  presentation = "auto",
  narrowWidth,
  side = "end",
  snap,
  defaultSnap,
  onSnapChange,
  snapPoints,
  dismissOnEscape,
  dismissOnBackdrop,
  dismissOnDrag,
  initialFocusRef,
  restoreFocusRef,
  className,
  children,
  ...rest
}: ResponsiveSheetProps) {
  const { strings } = useGiwa();
  const { isSheet } = useSheetPresentation({
    forced: presentation === "drawer" ? "popover" : presentation === "sheet" ? "sheet" : "auto",
    narrowWidth,
  });

  const resolvedCloseLabel = closeLabel ?? strings.close;
  const rootClassName = ["giwa-responsive-sheet", className].filter(Boolean).join(" ");

  if (isSheet) {
    return (
      <BottomSheet.Root
        {...rest}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        snap={snap}
        defaultSnap={defaultSnap}
        onSnapChange={onSnapChange}
        snapPoints={snapPoints}
        dismissOnEscape={dismissOnEscape}
        dismissOnBackdrop={dismissOnBackdrop}
        dismissOnDrag={dismissOnDrag}
        initialFocusRef={initialFocusRef}
        restoreFocusRef={restoreFocusRef}
        className={rootClassName}
        data-giwa-presentation="sheet"
      >
        <BottomSheet.Grabber />
        <BottomSheet.Header>
          <div className="giwa-overlay-header__text">
            <BottomSheet.Title>{title}</BottomSheet.Title>
            {hasSlotContent(description) ? (
              <BottomSheet.Description>{description}</BottomSheet.Description>
            ) : null}
          </div>
          <BottomSheet.Close type="button" aria-label={resolvedCloseLabel} />
        </BottomSheet.Header>
        <BottomSheet.Body>{children}</BottomSheet.Body>
        {hasSlotContent(footer) ? <BottomSheet.Footer>{footer}</BottomSheet.Footer> : null}
      </BottomSheet.Root>
    );
  }

  return (
    <Drawer.Root
      {...rest}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      side={side}
      dismissOnEscape={dismissOnEscape}
      dismissOnBackdrop={dismissOnBackdrop}
      initialFocusRef={initialFocusRef}
      restoreFocusRef={restoreFocusRef}
      className={rootClassName}
      data-giwa-presentation="drawer"
    >
      <Drawer.Header>
        <div className="giwa-overlay-header__text">
          <Drawer.Title>{title}</Drawer.Title>
          {hasSlotContent(description) ? (
            <Drawer.Description>{description}</Drawer.Description>
          ) : null}
        </div>
        <Drawer.Close type="button" aria-label={resolvedCloseLabel} />
      </Drawer.Header>
      <Drawer.Body>{children}</Drawer.Body>
      {hasSlotContent(footer) ? <Drawer.Footer>{footer}</Drawer.Footer> : null}
    </Drawer.Root>
  );
}

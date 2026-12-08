import {
  BottomSheet,
  Drawer,
  useSheetPresentation,
  type DialogCloseReason,
  type DrawerSide,
  type SheetCloseReason,
  type SheetSnap,
} from "@tounsoo/todae";
import type { ReactNode, RefObject } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type ResponsiveSheetCloseReason = DialogCloseReason | SheetCloseReason;
export type ResponsiveSheetPresentation = "auto" | "drawer" | "sheet";

export type ResponsiveSheetProps = {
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
  className?: string;
  children: ReactNode;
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
          <BottomSheet.Title>{title}</BottomSheet.Title>
          {hasSlotContent(description) ? (
            <BottomSheet.Description>{description}</BottomSheet.Description>
          ) : null}
          <BottomSheet.Close type="button" aria-label={resolvedCloseLabel} />
        </BottomSheet.Header>
        <BottomSheet.Body>{children}</BottomSheet.Body>
        {hasSlotContent(footer) ? <BottomSheet.Footer>{footer}</BottomSheet.Footer> : null}
      </BottomSheet.Root>
    );
  }

  return (
    <Drawer.Root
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
        <Drawer.Title>{title}</Drawer.Title>
        {hasSlotContent(description) ? (
          <Drawer.Description>{description}</Drawer.Description>
        ) : null}
        <Drawer.Close type="button" aria-label={resolvedCloseLabel} />
      </Drawer.Header>
      <Drawer.Body>{children}</Drawer.Body>
      {hasSlotContent(footer) ? <Drawer.Footer>{footer}</Drawer.Footer> : null}
    </Drawer.Root>
  );
}

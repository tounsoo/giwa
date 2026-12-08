import { Button, Dialog, type DialogRootProps } from "@tounsoo/todae";
import { useCallback, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";

export type ConfirmTone = "primary" | "critical";

export type ConfirmDialogProps = {
  title: ReactNode;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmTone?: ConfirmTone;
  pending?: boolean;
  onConfirm: () => void | Promise<void>;
  tone?: never;
} & Omit<DialogRootProps, "role" | "children" | "title">;

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel,
  confirmTone = "primary",
  pending = false,
  onConfirm,
  ...dialogProps
}: ConfirmDialogProps) {
  const { strings } = useGiwa();

  const handleConfirmClick = useCallback(() => {
    void onConfirm();
  }, [onConfirm]);

  return (
    <Dialog.Root role="alertdialog" {...dialogProps}>
      <Dialog.Header>
        <Dialog.Title>{title}</Dialog.Title>
      </Dialog.Header>
      <Dialog.Body>
        <Dialog.Description>{description}</Dialog.Description>
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close disabled={pending}>{cancelLabel ?? strings.cancel}</Dialog.Close>
        <Button.Root variant={confirmTone} disabled={pending} onClick={handleConfirmClick}>
          {confirmLabel ?? strings.confirm}
        </Button.Root>
      </Dialog.Footer>
    </Dialog.Root>
  );
}

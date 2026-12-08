import { Alert, Button, Dialog, Form, type DialogRootProps, type FormErrors } from "@tounsoo/todae";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type FormDialogSubmitVariant = "primary" | "critical";

export type FormDialogProps = Omit<DialogRootProps, "role" | "children" | "title" | "onSubmit"> & {
  title: ReactNode;
  description?: ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  submitVariant?: FormDialogSubmitVariant;
  pending?: boolean;
  errorSummary?: ReactNode;
  errors?: FormErrors;
  showFormSummary?: boolean;
  onSubmit: ComponentPropsWithRef<"form">["onSubmit"];
  children: ReactNode;
  role?: never;
};

export function FormDialog({
  title,
  description,
  submitLabel,
  cancelLabel,
  submitVariant = "primary",
  pending = false,
  errorSummary,
  errors,
  showFormSummary = true,
  onSubmit,
  children,
  dismissOnBackdrop = true,
  dismissOnEscape = true,
  className,
  ...dialogProps
}: FormDialogProps) {
  const { strings } = useGiwa();
  const rootClassName = ["giwa-form-dialog", className].filter(Boolean).join(" ");

  return (
    <Dialog.Root
      {...dialogProps}
      role="dialog"
      dismissOnBackdrop={pending ? false : dismissOnBackdrop}
      dismissOnEscape={pending ? false : dismissOnEscape}
      aria-busy={pending || undefined}
      className={rootClassName}
    >
      <Dialog.Header>
        <Dialog.Title>{title}</Dialog.Title>
        {hasSlotContent(description) ? (
          <Dialog.Description>{description}</Dialog.Description>
        ) : null}
      </Dialog.Header>
      <Form.Root errors={errors} onSubmit={onSubmit} className="giwa-form-dialog__form">
        <Dialog.Body>
          {hasSlotContent(errorSummary) ? (
            <Alert.Root tone="critical" className="giwa-form-dialog__error">
              <Alert.Description>{errorSummary}</Alert.Description>
            </Alert.Root>
          ) : null}
          {showFormSummary ? <Form.Summary /> : null}
          <div className="giwa-form-dialog__fields">{children}</div>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close disabled={pending}>{cancelLabel ?? strings.cancel}</Dialog.Close>
          <Button.Root type="submit" variant={submitVariant} disabled={pending}>
            {submitLabel ?? strings.save}
          </Button.Root>
        </Dialog.Footer>
      </Form.Root>
    </Dialog.Root>
  );
}

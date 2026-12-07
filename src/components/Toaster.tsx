import {
  createToaster,
  Toast,
  type CreateToasterOptions,
  type Toaster as TodaeToaster,
  type ToastLayout,
  type ToastPlacement,
  type ToastRecord,
  type ToastRegionProps,
} from "@tounsoo/todae";
import { isValidElement, type ReactNode } from "react";

export interface GiwaToastFields {
  readonly icon?: ReactNode;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export type GiwaToaster<T extends object = GiwaToastFields> = TodaeToaster<T>;

export type GiwaToastRecord<T extends object = GiwaToastFields> = ToastRecord<T>;

export function createGiwaToaster<T extends object = GiwaToastFields>(
  options: CreateToasterOptions = {},
): GiwaToaster<T> {
  return createToaster<T>({
    duration: options.duration ?? 5000,
  });
}

function isRenderableNode(value: unknown): value is ReactNode {
  return (
    value === null ||
    value === undefined ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    isValidElement(value)
  );
}

function extractToastFields(toast: object): Partial<GiwaToastFields> {
  const fields: { icon?: ReactNode; actionLabel?: string; onAction?: () => void } = {};
  if ("icon" in toast && isRenderableNode(toast.icon)) {
    fields.icon = toast.icon;
  }
  if ("actionLabel" in toast && typeof toast.actionLabel === "string") {
    fields.actionLabel = toast.actionLabel;
  }
  if ("onAction" in toast && typeof toast.onAction === "function") {
    const fn = toast.onAction;
    fields.onAction = () => {
      fn();
    };
  }
  return fields;
}

export type ToasterProps<T extends object = GiwaToastFields> = Omit<
  ToastRegionProps<T>,
  "children" | "toaster"
> & {
  toaster: GiwaToaster<T>;
  placement?: ToastPlacement;
  layout?: ToastLayout;
  renderToast?: (toast: GiwaToastRecord<T>) => ReactNode;
};

export function Toaster<T extends object = GiwaToastFields>({
  toaster,
  placement = "bottom-end",
  layout = "stack",
  renderToast,
  ...props
}: ToasterProps<T>) {
  return (
    <Toast.Region toaster={toaster} placement={placement} layout={layout} {...props}>
      {(toast) => {
        if (renderToast) {
          return renderToast(toast);
        }
        const fields = extractToastFields(toast);
        return (
          <Toast.Root tone={toast.tone}>
            {fields.icon !== undefined && fields.icon !== null ? (
              <Toast.Icon>{fields.icon}</Toast.Icon>
            ) : null}
            {toast.title !== undefined && toast.title !== null ? (
              <Toast.Title>{toast.title}</Toast.Title>
            ) : null}
            {toast.description !== undefined && toast.description !== null ? (
              <Toast.Description>{toast.description}</Toast.Description>
            ) : null}
            {fields.actionLabel && fields.onAction ? (
              <Toast.Action onClick={fields.onAction}>{fields.actionLabel}</Toast.Action>
            ) : null}
            <Toast.Close />
          </Toast.Root>
        );
      }}
    </Toast.Region>
  );
}

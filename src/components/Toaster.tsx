import {
  createToaster,
  Toast,
  type CreateToasterOptions,
  type Toaster as TodaeToaster,
  type ToastLayout,
  type ToastPlacement,
  type ToastRecord,
  type ToastRegionProps,
  type ToastSwipeDirection,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";

export type { ToastSwipeDirection };

export interface GiwaToastFields {
  readonly icon?: ReactNode;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export type GiwaToaster<T extends Partial<GiwaToastFields> = GiwaToastFields> = TodaeToaster<T>;

export type GiwaToastRecord<T extends Partial<GiwaToastFields> = GiwaToastFields> = ToastRecord<T>;

export function createGiwaToaster<T extends Partial<GiwaToastFields> = GiwaToastFields>(
  options: CreateToasterOptions = {},
): GiwaToaster<T> {
  return createToaster<T>({
    duration: options.duration ?? 5000,
  });
}

export type ToasterProps<T extends Partial<GiwaToastFields> = GiwaToastFields> = Omit<
  ToastRegionProps<T>,
  "children" | "toaster"
> & {
  toaster: GiwaToaster<T>;
  placement?: ToastPlacement;
  layout?: ToastLayout;
  renderToast?: (toast: GiwaToastRecord<T>) => ReactNode;
};

export function Toaster<T extends Partial<GiwaToastFields> = GiwaToastFields>({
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
        return (
          <Toast.Root tone={toast.tone}>
            {hasSlotContent(toast.icon) ? <Toast.Icon>{toast.icon}</Toast.Icon> : null}
            {hasSlotContent(toast.title) ? <Toast.Title>{toast.title}</Toast.Title> : null}
            {hasSlotContent(toast.description) ? (
              <Toast.Description>{toast.description}</Toast.Description>
            ) : null}
            {toast.actionLabel && toast.onAction ? (
              <Toast.Action onClick={toast.onAction}>{toast.actionLabel}</Toast.Action>
            ) : null}
            <Toast.Close />
          </Toast.Root>
        );
      }}
    </Toast.Region>
  );
}

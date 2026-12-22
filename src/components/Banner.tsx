import { Alert, type AlertRootProps, type AlertTone } from "@tounsoo/todae";
import { useCallback, useState, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type BannerTone = AlertTone;

export type BannerProps = Omit<AlertRootProps, "children" | "title"> & {
  tone?: BannerTone;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  dismissLabel?: string;
  onDismiss?: () => void;
  children?: never;
};

export function Banner({
  tone = "info",
  title,
  description,
  icon,
  action,
  dismissible = false,
  dismissLabel,
  onDismiss,
  className,
  ...rest
}: BannerProps) {
  const { strings } = useGiwa();
  const [dismissed, setDismissed] = useState(false);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    onDismiss?.();
  }, [onDismiss]);

  if (dismissible && dismissed) {
    return null;
  }

  const rootClassName = ["giwa-banner", className].filter(Boolean).join(" ");

  return (
    <Alert.Root tone={tone} data-giwa-tone={tone} className={rootClassName} {...rest}>
      {hasSlotContent(icon) ? <Alert.Icon>{icon}</Alert.Icon> : null}
      <Alert.Title>{title}</Alert.Title>
      {hasSlotContent(description) ? <Alert.Description>{description}</Alert.Description> : null}
      {hasSlotContent(action) ? <Alert.Actions>{action}</Alert.Actions> : null}
      {dismissible ? (
        <Alert.Close
          type="button"
          aria-label={dismissLabel ?? strings.dismiss}
          onClick={handleDismiss}
        />
      ) : null}
    </Alert.Root>
  );
}

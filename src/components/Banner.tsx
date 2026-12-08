import { Alert, type AlertRootProps, type AlertTone } from "@tounsoo/todae";
import { useCallback, useState, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";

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
    <Alert.Root tone={tone} className={rootClassName} {...rest}>
      {icon !== undefined && icon !== null ? <Alert.Icon>{icon}</Alert.Icon> : null}
      <Alert.Title>{title}</Alert.Title>
      {description !== undefined && description !== null ? (
        <Alert.Description>{description}</Alert.Description>
      ) : null}
      {action !== undefined && action !== null ? <Alert.Actions>{action}</Alert.Actions> : null}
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

import { Alert, Button, Code, type AlertRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";

export type ErrorStateProps = Omit<AlertRootProps, "children" | "title" | "tone"> & {
  title?: ReactNode;
  description: ReactNode;
  errorCode?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: ReactNode;
};

export function ErrorState({
  title,
  description,
  errorCode,
  onRetry,
  retryLabel,
  secondaryAction,
  className,
  ...rest
}: ErrorStateProps) {
  const { strings } = useGiwa();
  const rootClassName = ["giwa-error-state", className].filter(Boolean).join(" ");

  return (
    <Alert.Root tone="critical" className={rootClassName} {...rest}>
      <Alert.Title>{title ?? strings.errorTitle}</Alert.Title>
      <Alert.Description>
        <div className="giwa-error-state__content">
          <span>{description}</span>
          {errorCode ? <Code.Root className="giwa-error-state__code">{errorCode}</Code.Root> : null}
        </div>
      </Alert.Description>
      {onRetry || secondaryAction ? (
        <Alert.Actions>
          {onRetry ? (
            <Button.Root type="button" variant="primary" onClick={onRetry}>
              {retryLabel ?? strings.retry}
            </Button.Root>
          ) : null}
          {secondaryAction ?? null}
        </Alert.Actions>
      ) : null}
    </Alert.Root>
  );
}

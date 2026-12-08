import { Alert, Button, Code, type AlertRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export type ErrorStateProps = Omit<AlertRootProps, "children" | "title" | "tone"> & {
  title?: ReactNode;
  description: ReactNode;
  errorCode?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: ReactNode;
  tone?: never;
  children?: never;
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
  const hasSecondaryAction = hasSlotContent(secondaryAction);

  return (
    <Alert.Root className={rootClassName} {...rest} tone="critical">
      <Alert.Title>{title ?? strings.errorTitle}</Alert.Title>
      <Alert.Description>
        <div className="giwa-error-state__content">
          <div className="giwa-error-state__message">{description}</div>
          {errorCode ? <Code.Root className="giwa-error-state__code">{errorCode}</Code.Root> : null}
        </div>
      </Alert.Description>
      {onRetry || hasSecondaryAction ? (
        <Alert.Actions>
          {onRetry ? (
            <Button.Root type="button" variant="primary" onClick={onRetry}>
              {retryLabel ?? strings.retry}
            </Button.Root>
          ) : null}
          {hasSecondaryAction ? secondaryAction : null}
        </Alert.Actions>
      ) : null}
    </Alert.Root>
  );
}

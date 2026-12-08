import { Loader, Skeleton, VisuallyHidden } from "@tounsoo/todae";
import { useId, type ComponentPropsWithRef } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { Text } from "./Text";

export type LoadingStateVariant = "skeleton" | "spinner" | "dots";

export type LoadingStateProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  variant?: LoadingStateVariant;
  lines?: number;
  label?: string;
  inline?: boolean;
  children?: never;
};

export function LoadingState({
  variant = "skeleton",
  lines = 3,
  label,
  inline = false,
  className,
  role = "status",
  "aria-live": ariaLive = "polite",
  ...rest
}: LoadingStateProps) {
  const { strings } = useGiwa();
  const labelId = useId();
  const resolvedLabel = label ?? strings.loading;
  const lineCount = Number.isFinite(lines) ? Math.max(1, Math.floor(lines)) : 3;
  const rootClassName = [
    "giwa-loading-state",
    inline ? "giwa-loading-state--inline" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div role={role} aria-live={ariaLive} aria-busy="true" className={rootClassName} {...rest}>
      {variant === "skeleton" ? (
        <>
          <VisuallyHidden.Root>{resolvedLabel}</VisuallyHidden.Root>
          <div aria-hidden="true" className="giwa-loading-state__lines">
            {Array.from({ length: lineCount }, (_, index) => {
              const isShort = lineCount > 1 && index === lineCount - 1;
              return (
                <Skeleton.Root
                  key={index}
                  className={
                    isShort
                      ? "giwa-loading-state__line giwa-loading-state__line--short"
                      : "giwa-loading-state__line"
                  }
                />
              );
            })}
          </div>
        </>
      ) : (
        <div className="giwa-loading-state__indicator">
          <Loader.Root variant={variant} aria-labelledby={labelId} />
          <Text id={labelId} as="span" textRole="caption" tone="muted">
            {resolvedLabel}
          </Text>
        </div>
      )}
    </div>
  );
}

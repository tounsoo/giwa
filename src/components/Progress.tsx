import { Progress as TodaeProgress, type ProgressRootProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

type ProgressLabelProps = {
  label: Exclude<ReactNode, boolean | null | undefined>;
  "aria-label"?: never;
  "aria-labelledby"?: never;
};

type ProgressAriaLabelProps = {
  label?: never;
  "aria-label": string;
  "aria-labelledby"?: never;
};

type ProgressAriaLabelledByProps = {
  label?: never;
  "aria-labelledby": string;
  "aria-label"?: never;
};

export type ProgressProps = Omit<ProgressRootProps, "aria-label" | "aria-labelledby" | "children"> &
  (ProgressLabelProps | ProgressAriaLabelProps | ProgressAriaLabelledByProps) & {
    valueLabel?: ReactNode;
    children?: never;
  };

function wrapProgressWithField(
  progressEl: ReactNode,
  visibleLabel: ReactNode,
  labelId: string,
  hasVisibleLabel: boolean,
  valueLabel: ReactNode,
  hasValueLabel: boolean,
) {
  if (!hasVisibleLabel && !hasValueLabel) {
    return progressEl;
  }

  return (
    <div className="giwa-progress-field">
      <div className="giwa-progress-field__header">
        {hasVisibleLabel ? (
          <Text as="span" id={labelId} textRole="label">
            {visibleLabel}
          </Text>
        ) : null}
        {hasValueLabel ? (
          <Text as="span" textRole="caption" tone="muted">
            {valueLabel}
          </Text>
        ) : null}
      </div>
      {progressEl}
    </div>
  );
}

export function Progress(props: ProgressProps) {
  const labelId = useId();
  const hasValueLabel = hasSlotContent(props.valueLabel);
  const rootClassName = ["giwa-progress", props.className].filter(Boolean).join(" ");

  if (props.label !== undefined) {
    const {
      label,
      valueLabel,
      "aria-label": _al,
      "aria-labelledby": _alb,
      className: _cn,
      children: _c,
      ...rest
    } = props;
    const hasVisibleLabel = hasSlotContent(label);

    return wrapProgressWithField(
      hasVisibleLabel ? (
        <TodaeProgress.Root {...rest} className={rootClassName} aria-labelledby={labelId} />
      ) : (
        <TodaeProgress.Root {...rest} className={rootClassName} />
      ),
      label,
      labelId,
      hasVisibleLabel,
      valueLabel,
      hasValueLabel,
    );
  }

  if (props["aria-label"] !== undefined) {
    const {
      label: _l,
      valueLabel,
      "aria-label": ariaLabel,
      "aria-labelledby": _alb,
      className: _cn,
      children: _c,
      ...rest
    } = props;
    const trimmedAriaLabel = ariaLabel.trim();

    return wrapProgressWithField(
      <TodaeProgress.Root
        {...rest}
        className={rootClassName}
        aria-label={trimmedAriaLabel.length > 0 ? trimmedAriaLabel : undefined}
      />,
      null,
      labelId,
      false,
      valueLabel,
      hasValueLabel,
    );
  }

  const {
    label: _l,
    valueLabel,
    "aria-label": _al,
    "aria-labelledby": ariaLabelledBy,
    className: _cn,
    children: _c,
    ...rest
  } = props;
  const trimmedAriaLabelledBy = ariaLabelledBy?.trim() ?? "";

  return wrapProgressWithField(
    <TodaeProgress.Root
      {...rest}
      className={rootClassName}
      aria-labelledby={trimmedAriaLabelledBy.length > 0 ? trimmedAriaLabelledBy : undefined}
    />,
    null,
    labelId,
    false,
    valueLabel,
    hasValueLabel,
  );
}

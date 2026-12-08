import { Meter as TodaeMeter, type MeterRootProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

type MeterLabelProps = {
  label: Exclude<ReactNode, boolean | null | undefined>;
  "aria-label"?: never;
  "aria-labelledby"?: never;
};

type MeterAriaLabelProps = {
  label?: never;
  "aria-label": string;
  "aria-labelledby"?: never;
};

type MeterAriaLabelledByProps = {
  label?: never;
  "aria-labelledby": string;
  "aria-label"?: never;
};

export type MeterProps = Omit<
  MeterRootProps,
  "value" | "aria-label" | "aria-labelledby" | "children"
> &
  (MeterLabelProps | MeterAriaLabelProps | MeterAriaLabelledByProps) & {
    value: number;
    valueLabel?: ReactNode;
    children?: never;
  };

function wrapMeterWithField(
  meterEl: ReactNode,
  visibleLabel: ReactNode,
  labelId: string,
  hasVisibleLabel: boolean,
  valueLabel: ReactNode,
  hasValueLabel: boolean,
) {
  if (!hasVisibleLabel && !hasValueLabel) {
    return meterEl;
  }

  return (
    <div className="giwa-meter-field">
      <div className="giwa-meter-field__header">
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
      {meterEl}
    </div>
  );
}

export function Meter(props: MeterProps) {
  const labelId = useId();
  const hasValueLabel = hasSlotContent(props.valueLabel);
  const rootClassName = ["giwa-meter", props.className].filter(Boolean).join(" ");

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

    return wrapMeterWithField(
      hasVisibleLabel ? (
        <TodaeMeter.Root {...rest} className={rootClassName} aria-labelledby={labelId} />
      ) : (
        <TodaeMeter.Root {...rest} className={rootClassName} />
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

    return wrapMeterWithField(
      <TodaeMeter.Root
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

  return wrapMeterWithField(
    <TodaeMeter.Root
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

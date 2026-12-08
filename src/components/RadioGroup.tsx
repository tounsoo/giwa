import {
  RadioGroup as TodaeRadioGroup,
  type RadioGroupOrientation,
  type RadioGroupRootProps,
} from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type { RadioGroupOrientation };

export interface RadioOption {
  readonly value: string;
  readonly label: ReactNode;
  readonly disabled?: boolean;
}

type RadioGroupLabelProps = {
  label: Exclude<ReactNode, boolean | null | undefined>;
  "aria-label"?: never;
  "aria-labelledby"?: never;
};

type RadioGroupAriaLabelProps = {
  label?: never;
  "aria-label": string;
  "aria-labelledby"?: never;
};

type RadioGroupAriaLabelledByProps = {
  label?: never;
  "aria-labelledby": string;
  "aria-label"?: never;
};

export type RadioGroupProps = Omit<
  RadioGroupRootProps,
  "children" | "aria-label" | "aria-labelledby"
> &
  (RadioGroupLabelProps | RadioGroupAriaLabelProps | RadioGroupAriaLabelledByProps) & {
    options: readonly RadioOption[];
    description?: ReactNode;
    children?: never;
  };

function wrapWithDescription(
  groupEl: ReactNode,
  description: ReactNode,
  descriptionId: string,
  hasDescription: boolean,
) {
  if (!hasDescription) return groupEl;
  return (
    <div className="giwa-radio-group-field">
      {groupEl}
      <Text
        id={descriptionId}
        textRole="caption"
        tone="muted"
        className="giwa-radio-group-field__description"
      >
        {description}
      </Text>
    </div>
  );
}

export function RadioGroup(props: RadioGroupProps) {
  const labelId = useId();
  const descriptionId = useId();
  const hasDescription = hasSlotContent(props.description);
  const orientation = props.orientation ?? "vertical";
  const rootClassName = ["giwa-radio-group", props.className].filter(Boolean).join(" ");
  const mergedDescribedBy =
    [props["aria-describedby"], hasDescription ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const optionItems = props.options.map((opt) => (
    <TodaeRadioGroup.Item key={opt.value} value={opt.value} disabled={opt.disabled}>
      {opt.label}
    </TodaeRadioGroup.Item>
  ));

  if (props.label !== undefined) {
    const {
      label,
      "aria-label": _al,
      "aria-labelledby": _alb,
      options: _options,
      description,
      orientation: _o,
      className: _cn,
      "aria-describedby": _ad,
      children: _c,
      ...rest
    } = props;
    const hasVisibleLabel = hasSlotContent(label);

    return (
      <div className="giwa-radio-group-field">
        {hasVisibleLabel ? (
          <>
            <Text as="span" id={labelId} textRole="label">
              {label}
            </Text>
            <TodaeRadioGroup.Root
              {...rest}
              orientation={orientation}
              className={rootClassName}
              aria-labelledby={labelId}
              aria-describedby={mergedDescribedBy}
            >
              {optionItems}
            </TodaeRadioGroup.Root>
          </>
        ) : (
          <TodaeRadioGroup.Root
            {...rest}
            orientation={orientation}
            className={rootClassName}
            aria-label=""
            aria-describedby={mergedDescribedBy}
          >
            {optionItems}
          </TodaeRadioGroup.Root>
        )}
        {hasDescription ? (
          <Text
            id={descriptionId}
            textRole="caption"
            tone="muted"
            className="giwa-radio-group-field__description"
          >
            {description}
          </Text>
        ) : null}
      </div>
    );
  }

  if (props["aria-label"] !== undefined) {
    const {
      label: _l,
      "aria-label": ariaLabel,
      "aria-labelledby": _alb,
      options: _options,
      description,
      orientation: _o,
      className: _cn,
      "aria-describedby": _ad,
      children: _c,
      ...rest
    } = props;

    return wrapWithDescription(
      <TodaeRadioGroup.Root
        {...rest}
        orientation={orientation}
        className={rootClassName}
        aria-label={ariaLabel}
        aria-describedby={mergedDescribedBy}
      >
        {optionItems}
      </TodaeRadioGroup.Root>,
      description,
      descriptionId,
      hasDescription,
    );
  }

  const {
    label: _l,
    "aria-label": _al,
    "aria-labelledby": ariaLabelledBy,
    options: _options,
    description,
    orientation: _o,
    className: _cn,
    "aria-describedby": _ad,
    children: _c,
    ...rest
  } = props;

  return wrapWithDescription(
    <TodaeRadioGroup.Root
      {...rest}
      orientation={orientation}
      className={rootClassName}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={mergedDescribedBy}
    >
      {optionItems}
    </TodaeRadioGroup.Root>,
    description,
    descriptionId,
    hasDescription,
  );
}

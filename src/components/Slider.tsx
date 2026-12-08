import {
  Slider as TodaeSlider,
  type SliderRangeProps,
  type SliderRangeValue,
  type SliderSingleProps,
} from "@tounsoo/todae";
import type { ChangeEvent } from "react";

export type { SliderRangeValue };

export type SliderSingleModeProps = Omit<SliderSingleProps, "onValueChange"> & {
  onValueChange?: (value: number) => void;
  startValueText?: never;
  endValueText?: never;
};

export type SliderRangeModeProps = SliderRangeProps;

export type SliderProps = SliderSingleModeProps | SliderRangeModeProps;

export function Slider(props: SliderProps) {
  const rootClassName = ["giwa-slider", props.className].filter(Boolean).join(" ");

  if (props.mode === "range") {
    const { className: _cn, ...rest } = props;
    return <TodaeSlider.Root {...rest} className={rootClassName} />;
  }

  const { onValueChange, onChange, className: _cn, ...rest } = props;
  const handleChange =
    onChange || onValueChange
      ? (event: ChangeEvent<HTMLInputElement>) => {
          onChange?.(event);
          onValueChange?.(Number(event.target.value));
        }
      : undefined;

  return <TodaeSlider.Root {...rest} onChange={handleChange} className={rootClassName} />;
}

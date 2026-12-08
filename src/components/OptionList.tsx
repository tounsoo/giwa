import {
  OptionList as TodaeOptionList,
  type OptionListMultipleProps,
  type OptionListSingleProps,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";

export interface OptionListItem {
  readonly value: string;
  readonly label: ReactNode;
  readonly detail?: ReactNode;
  readonly disabled?: boolean;
}

type OptionListAccessibleName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

type OptionListOwnProps = {
  options: readonly OptionListItem[];
  children?: never;
};

export type OptionListSingleModeProps = Omit<
  OptionListSingleProps,
  "children" | "aria-label" | "aria-labelledby"
> &
  OptionListAccessibleName &
  OptionListOwnProps;

export type OptionListMultipleModeProps = Omit<
  OptionListMultipleProps,
  "children" | "aria-label" | "aria-labelledby"
> &
  OptionListAccessibleName &
  OptionListOwnProps;

export type OptionListProps = OptionListSingleModeProps | OptionListMultipleModeProps;

function renderOptionListItems(options: readonly OptionListItem[]): ReactNode {
  return options.map((item) =>
    hasSlotContent(item.detail) ? (
      <TodaeOptionList.Option key={item.value} value={item.value} disabled={item.disabled}>
        {item.label}
        <TodaeOptionList.OptionDetail>{item.detail}</TodaeOptionList.OptionDetail>
      </TodaeOptionList.Option>
    ) : (
      <TodaeOptionList.Option key={item.value} value={item.value} disabled={item.disabled}>
        {item.label}
      </TodaeOptionList.Option>
    ),
  );
}

export function OptionList(props: OptionListProps) {
  const rootClassName = ["giwa-option-list", props.className].filter(Boolean).join(" ");

  if (props.selectionMode === "multiple") {
    const { options, className: _cn, children: _c, selectionMode: _sm, ...rest } = props;
    return (
      <TodaeOptionList.Root {...rest} selectionMode="multiple" className={rootClassName}>
        {renderOptionListItems(options)}
      </TodaeOptionList.Root>
    );
  }

  const { options, className: _cn, children: _c, ...rest } = props;
  return (
    <TodaeOptionList.Root {...rest} className={rootClassName}>
      {renderOptionListItems(options)}
    </TodaeOptionList.Root>
  );
}

import {
  Button as TodaeButton,
  ToggleGroup as TodaeToggleGroup,
  type ToggleGroupMultipleProps,
  type ToggleGroupOrientation,
  type ToggleGroupSingleProps,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";

export type { ToggleGroupOrientation };

export interface ToggleGroupItemOption {
  readonly value: string;
  readonly label?: ReactNode;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
}

type ToggleGroupAccessibleName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

type ToggleGroupOwnProps = {
  items: readonly ToggleGroupItemOption[];
  children?: never;
};

export type ToggleGroupSingleModeProps = Omit<
  ToggleGroupSingleProps,
  "children" | "aria-label" | "aria-labelledby"
> &
  ToggleGroupAccessibleName &
  ToggleGroupOwnProps;

export type ToggleGroupMultipleModeProps = Omit<
  ToggleGroupMultipleProps,
  "children" | "aria-label" | "aria-labelledby"
> &
  ToggleGroupAccessibleName &
  ToggleGroupOwnProps;

export type ToggleGroupProps = ToggleGroupSingleModeProps | ToggleGroupMultipleModeProps;

function renderToggleItems(items: readonly ToggleGroupItemOption[]): ReactNode {
  return items.map((item) => (
    <TodaeToggleGroup.Item
      key={item.value}
      value={item.value}
      disabled={item.disabled}
      aria-label={item["aria-label"]}
    >
      {hasSlotContent(item.icon) ? <TodaeButton.Icon>{item.icon}</TodaeButton.Icon> : null}
      {item.label}
    </TodaeToggleGroup.Item>
  ));
}

export function ToggleGroup(props: ToggleGroupProps) {
  const rootClassName = ["giwa-toggle-group", props.className].filter(Boolean).join(" ");

  if (props.selectionMode === "multiple") {
    const { items, className: _cn, children: _c, selectionMode: _sm, ...rest } = props;
    return (
      <TodaeToggleGroup.Root {...rest} selectionMode="multiple" className={rootClassName}>
        {renderToggleItems(items)}
      </TodaeToggleGroup.Root>
    );
  }

  const { items, className: _cn, children: _c, ...rest } = props;
  return (
    <TodaeToggleGroup.Root {...rest} className={rootClassName}>
      {renderToggleItems(items)}
    </TodaeToggleGroup.Root>
  );
}

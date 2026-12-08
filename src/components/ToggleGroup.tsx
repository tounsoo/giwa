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

type ToggleGroupItemBase = {
  readonly value: string;
  readonly disabled?: boolean;
};

export type ToggleGroupItemOption = ToggleGroupItemBase &
  (
    | {
        readonly label: NonNullable<ReactNode>;
        readonly icon?: ReactNode;
        readonly "aria-label"?: string;
      }
    | {
        readonly label?: never;
        readonly icon: NonNullable<ReactNode>;
        readonly "aria-label": string;
      }
  );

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
  return items.map((item) => {
    const hasIcon = hasSlotContent(item.icon);
    const hasLabel = hasSlotContent(item.label);
    if (hasIcon && hasLabel) {
      return (
        <TodaeToggleGroup.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          aria-label={item["aria-label"]}
        >
          <TodaeButton.Icon>{item.icon}</TodaeButton.Icon>
          {item.label}
        </TodaeToggleGroup.Item>
      );
    }
    if (hasIcon) {
      return (
        <TodaeToggleGroup.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          aria-label={item["aria-label"]}
        >
          <TodaeButton.Icon>{item.icon}</TodaeButton.Icon>
        </TodaeToggleGroup.Item>
      );
    }
    return (
      <TodaeToggleGroup.Item
        key={item.value}
        value={item.value}
        disabled={item.disabled}
        aria-label={item["aria-label"]}
      >
        {item.label}
      </TodaeToggleGroup.Item>
    );
  });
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

import { Tabs as TodaeTabs, type TabsActivation, type TabsOrientation } from "@tounsoo/todae";
import type { ComponentPropsWithRef, ReactNode } from "react";

export type { TabsActivation, TabsOrientation };

export interface TabItem {
  readonly value: string;
  readonly label: ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
  readonly keepMounted?: boolean;
}

type TabsListNameProps =
  | {
      listLabel?: string;
      listLabelledBy?: never;
    }
  | {
      listLabel?: never;
      listLabelledBy?: string;
    };

type TabsSharedProps = TabsListNameProps & {
  items: readonly TabItem[];
  orientation?: TabsOrientation;
  activation?: TabsActivation;
  arrows?: boolean;
  listClassName?: string;
  panelClassName?: string;
  children?: never;
} & Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "onChange">;

export type TabsProps = TabsSharedProps &
  (
    | {
        value: string;
        onValueChange: (value: string) => void;
        defaultValue?: never;
      }
    | {
        defaultValue?: string;
        onValueChange?: (value: string) => void;
        value?: never;
      }
  );

export function Tabs(props: TabsProps) {
  const {
    items,
    orientation,
    activation,
    arrows,
    listLabel,
    listLabelledBy,
    listClassName,
    panelClassName,
    className,
    children: _children,
    ...rest
  } = props;
  const rootClassName = ["giwa-tabs", className].filter(Boolean).join(" ");
  const normalizedListLabel = listLabel?.trim() ? listLabel : undefined;
  const normalizedListLabelledBy = listLabelledBy?.trim() ? listLabelledBy : undefined;

  const listNode = (
    <TodaeTabs.List
      arrows={arrows}
      aria-label={normalizedListLabel}
      aria-labelledby={normalizedListLabelledBy}
      className={listClassName}
    >
      {items.map((item) => (
        <TodaeTabs.Tab key={item.value} value={item.value} disabled={item.disabled}>
          {item.label}
        </TodaeTabs.Tab>
      ))}
    </TodaeTabs.List>
  );

  const panelNodes = items.map((item) => (
    <TodaeTabs.Panel
      key={item.value}
      value={item.value}
      keepMounted={item.keepMounted}
      className={panelClassName}
    >
      {item.content}
    </TodaeTabs.Panel>
  ));

  if (props.value !== undefined) {
    const {
      value,
      onValueChange,
      defaultValue: _defaultValue,
      items: _items,
      orientation: _orientation,
      activation: _activation,
      arrows: _arrows,
      listLabel: _listLabel,
      listLabelledBy: _listLabelledBy,
      listClassName: _listClassName,
      panelClassName: _panelClassName,
      className: _className,
      children: _c,
      ...rootProps
    } = props;

    return (
      <TodaeTabs.Root
        {...rootProps}
        value={value}
        onValueChange={onValueChange}
        orientation={orientation}
        activation={activation}
        className={rootClassName}
      >
        {listNode}
        {panelNodes}
      </TodaeTabs.Root>
    );
  }

  const { value: _value, defaultValue, onValueChange, ...rootProps } = rest;
  const defaultEnabledValue =
    defaultValue ?? items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";

  return (
    <TodaeTabs.Root
      {...rootProps}
      defaultValue={defaultEnabledValue}
      onValueChange={onValueChange}
      orientation={orientation}
      activation={activation}
      className={rootClassName}
    >
      {listNode}
      {panelNodes}
    </TodaeTabs.Root>
  );
}

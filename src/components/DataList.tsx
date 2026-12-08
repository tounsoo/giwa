import {
  DataList as TodaeDataList,
  type DataListOrientation,
  type DataListRootProps,
} from "@tounsoo/todae";
import type { ReactNode } from "react";

export type { DataListOrientation };

export interface DataListEntry {
  readonly id?: string;
  readonly term: ReactNode;
  readonly details: ReactNode;
}

export type DataListProps = Omit<DataListRootProps, "children"> & {
  items: readonly DataListEntry[];
  children?: never;
};

export function DataList({
  items,
  orientation = "horizontal",
  className,
  children: _children,
  ...rest
}: DataListProps) {
  const rootClassName = ["giwa-data-list", className].filter(Boolean).join(" ");

  return (
    <TodaeDataList.Root orientation={orientation} className={rootClassName} {...rest}>
      {items.map((item, index) => (
        <TodaeDataList.Item key={item.id ?? `entry-${index}`}>
          <TodaeDataList.Term>{item.term}</TodaeDataList.Term>
          <TodaeDataList.Details>{item.details}</TodaeDataList.Details>
        </TodaeDataList.Item>
      ))}
    </TodaeDataList.Root>
  );
}

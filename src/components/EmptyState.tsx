import {
  EmptyState as TodaeEmptyState,
  type EmptyStateRootProps,
  type EmptyStateTitleAs,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";

export type EmptyStateProps = Omit<EmptyStateRootProps, "title" | "children"> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  actions?: never;
  titleAs?: EmptyStateTitleAs;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  titleAs = "h2",
  className,
  ...props
}: EmptyStateProps) {
  const rootClassName = ["giwa-empty-state", className].filter(Boolean).join(" ");

  return (
    <TodaeEmptyState.Root className={rootClassName} {...props}>
      {hasSlotContent(icon) ? <TodaeEmptyState.Icon>{icon}</TodaeEmptyState.Icon> : null}
      <TodaeEmptyState.Title as={titleAs}>{title}</TodaeEmptyState.Title>
      {hasSlotContent(description) ? (
        <TodaeEmptyState.Description>{description}</TodaeEmptyState.Description>
      ) : null}
      {hasSlotContent(action) ? <TodaeEmptyState.Actions>{action}</TodaeEmptyState.Actions> : null}
    </TodaeEmptyState.Root>
  );
}

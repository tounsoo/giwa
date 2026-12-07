import {
  EmptyState as TodaeEmptyState,
  type EmptyStateRootProps,
  type EmptyStateTitleAs,
} from "@tounsoo/todae";
import type { ReactNode } from "react";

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
  ...props
}: EmptyStateProps) {
  return (
    <TodaeEmptyState.Root {...props}>
      {icon !== undefined && icon !== null ? (
        <TodaeEmptyState.Icon>{icon}</TodaeEmptyState.Icon>
      ) : null}
      <TodaeEmptyState.Title as={titleAs}>{title}</TodaeEmptyState.Title>
      {description !== undefined && description !== null ? (
        <TodaeEmptyState.Description>{description}</TodaeEmptyState.Description>
      ) : null}
      {action !== undefined && action !== null ? (
        <TodaeEmptyState.Actions>{action}</TodaeEmptyState.Actions>
      ) : null}
    </TodaeEmptyState.Root>
  );
}

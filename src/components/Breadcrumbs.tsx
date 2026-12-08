import {
  Breadcrumbs as TodaeBreadcrumbs,
  Link as TodaeLink,
  type BreadcrumbsRootProps,
  type LinkRenderProps,
} from "@tounsoo/todae";
import type { MouseEventHandler, ReactElement, ReactNode } from "react";

export interface BreadcrumbItem {
  readonly id?: string;
  readonly label: ReactNode;
  readonly href?: string;
  readonly current?: boolean;
  readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
  readonly render?: (props: LinkRenderProps) => ReactElement;
}

export type BreadcrumbsProps = Omit<BreadcrumbsRootProps, "children"> & {
  items: readonly BreadcrumbItem[];
  children?: never;
};

export function Breadcrumbs({
  items,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
  children: _children,
  ...rest
}: BreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  const rootClassName = ["giwa-breadcrumbs", className].filter(Boolean).join(" ");
  const normalizedAriaLabel = ariaLabel?.trim() || undefined;
  const normalizedAriaLabelledBy = ariaLabelledBy?.trim() || undefined;
  const explicitCurrentIndex = items.findIndex((entry) => entry.current === true);

  return (
    <TodaeBreadcrumbs.Root
      className={rootClassName}
      {...rest}
      {...(normalizedAriaLabel ? { "aria-label": normalizedAriaLabel } : {})}
      {...(normalizedAriaLabelledBy ? { "aria-labelledby": normalizedAriaLabelledBy } : {})}
    >
      {items.map((item, index) => {
        const isCurrent =
          explicitCurrentIndex !== -1
            ? index === explicitCurrentIndex
            : (item.current ?? index === items.length - 1);
        const isInteractive =
          !isCurrent &&
          (item.href !== undefined || item.onClick !== undefined || item.render !== undefined);
        const key = item.id ?? `crumb-${index}`;

        return (
          <TodaeBreadcrumbs.Item key={key} current={isCurrent}>
            {isInteractive ? (
              <TodaeLink.Root
                render={item.render}
                href={item.render ? item.href : (item.href ?? "#")}
                onClick={
                  !item.render && item.href === undefined && item.onClick
                    ? (event) => {
                        event.preventDefault();
                        item.onClick?.(event);
                      }
                    : item.onClick
                }
              >
                {item.label}
              </TodaeLink.Root>
            ) : (
              item.label
            )}
          </TodaeBreadcrumbs.Item>
        );
      })}
    </TodaeBreadcrumbs.Root>
  );
}

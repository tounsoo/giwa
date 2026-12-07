import { Breadcrumbs, Link, Stack } from "@tounsoo/todae";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Text } from "./Text";

export interface PageHeaderBreadcrumb {
  readonly label: string;
  readonly href?: string;
  readonly current?: boolean;
}

export type PageHeaderHeadingLevel = "h1" | "h2" | "h3";

export type PageHeaderProps = {
  title: ReactNode;
  headingLevel?: PageHeaderHeadingLevel;
  kicker?: ReactNode;
  description?: ReactNode;
  breadcrumbs?: readonly PageHeaderBreadcrumb[];
  actions?: ReactNode;
} & Omit<ComponentPropsWithRef<"header">, "title" | "children">;

export function PageHeader({
  title,
  headingLevel = "h1",
  kicker,
  description,
  breadcrumbs,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  const mergedClassName = ["giwa-page-header", className].filter(Boolean).join(" ");

  return (
    <header className={mergedClassName} {...props}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs.Root>
          {breadcrumbs.map((crumb, index) => {
            const isCurrent = crumb.current ?? index === breadcrumbs.length - 1;
            return (
              <Breadcrumbs.Item key={`${crumb.label}-${index}`} current={isCurrent}>
                {crumb.href && !isCurrent ? (
                  <Link.Root href={crumb.href}>{crumb.label}</Link.Root>
                ) : (
                  crumb.label
                )}
              </Breadcrumbs.Item>
            );
          })}
        </Breadcrumbs.Root>
      ) : null}
      <div className="giwa-page-header__row">
        <Stack.Root gap="condensed">
          {kicker !== undefined && kicker !== null ? <Text textRole="label">{kicker}</Text> : null}
          <Text textRole="headline" as={headingLevel}>
            {title}
          </Text>
          {description !== undefined && description !== null ? (
            <Text textRole="body" tone="muted">
              {description}
            </Text>
          ) : null}
        </Stack.Root>
        {actions !== undefined && actions !== null ? (
          <Stack.Root direction="row" gap="condensed" align="center" wrap>
            {actions}
          </Stack.Root>
        ) : null}
      </div>
    </header>
  );
}

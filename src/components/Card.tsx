import { Card as TodaeCard, type CardRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type CardTitleAs = "h2" | "h3" | "h4" | "p";
export type CardPadding = "default" | "none";

export type CardProps = Omit<CardRootProps, "title"> & {
  title?: ReactNode;
  titleAs?: CardTitleAs;
  description?: ReactNode;
  headerActions?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  padding?: CardPadding;
};

export function Card({
  title,
  titleAs = "h2",
  description,
  headerActions,
  header,
  footer,
  padding = "default",
  className,
  children,
  ...props
}: CardProps) {
  const rootClassName = ["giwa-card", className].filter(Boolean).join(" ");
  const hasCustomHeader = hasSlotContent(header);
  const hasTitle = hasSlotContent(title);
  const hasDescription = hasSlotContent(description);
  const hasHeaderActions = hasSlotContent(headerActions);
  const showHeader = hasCustomHeader || hasTitle || hasDescription || hasHeaderActions;
  const showBody = hasSlotContent(children);
  const showFooter = hasSlotContent(footer);

  return (
    <TodaeCard.Root className={rootClassName} {...props}>
      {showHeader ? (
        <TodaeCard.Header className="giwa-card__header">
          {hasCustomHeader ? (
            header
          ) : (
            <>
              <div className="giwa-card__header-text">
                {hasTitle ? (
                  <Text textRole="title" as={titleAs}>
                    {title}
                  </Text>
                ) : null}
                {hasDescription ? (
                  <Text textRole="caption" tone="muted">
                    {description}
                  </Text>
                ) : null}
              </div>
              {hasHeaderActions ? (
                <div className="giwa-card__header-actions">{headerActions}</div>
              ) : null}
            </>
          )}
        </TodaeCard.Header>
      ) : null}
      {showBody ? (
        padding === "none" ? (
          <div className="giwa-card__body--flush">{children}</div>
        ) : (
          <TodaeCard.Body>{children}</TodaeCard.Body>
        )
      ) : null}
      {showFooter ? <TodaeCard.Footer>{footer}</TodaeCard.Footer> : null}
    </TodaeCard.Root>
  );
}

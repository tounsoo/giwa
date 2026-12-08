import { Nav as TodaeNav, type LinkRenderProps, type NavRootProps } from "@tounsoo/todae";
import type { MouseEventHandler, ReactElement, ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";

export interface NavLinkItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly href?: string;
  readonly current?: boolean;
  readonly onSelect?: () => void;
  readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
  readonly render?: (props: LinkRenderProps) => ReactElement;
  readonly children?: readonly NavLinkItem[];
  readonly branchLabel?: string;
  readonly defaultOpen?: boolean;
}

export interface NavGroupSpec {
  readonly id: string;
  readonly label?: ReactNode;
  readonly "aria-label"?: string;
  readonly items: readonly NavLinkItem[];
}

export type NavProps = (
  | {
      groups: readonly NavGroupSpec[];
      items?: never;
    }
  | {
      items: readonly NavLinkItem[];
      groups?: never;
    }
) &
  Omit<NavRootProps, "children"> & {
    children?: never;
  };

function renderNavItem(item: NavLinkItem, fallbackBranchLabel: string): ReactElement {
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  const hasLink =
    item.href !== undefined ||
    item.onSelect !== undefined ||
    item.onClick !== undefined ||
    item.render !== undefined;

  const linkNode = hasLink ? (
    <TodaeNav.Link
      href={item.href ?? "#"}
      render={item.render}
      aria-current={item.current ? "page" : undefined}
      onClick={
        item.onSelect
          ? (event) => {
              event.preventDefault();
              item.onClick?.(event);
              item.onSelect?.();
            }
          : item.onClick
      }
    >
      {item.label}
    </TodaeNav.Link>
  ) : null;

  if (hasChildren) {
    const childNodes = item.children?.map((child) => renderNavItem(child, fallbackBranchLabel));
    const branchToggleLabel = hasLink
      ? (item.branchLabel ?? (typeof item.label === "string" ? item.label : fallbackBranchLabel))
      : item.label;

    return (
      <TodaeNav.Item key={item.id}>
        {linkNode}
        <TodaeNav.Branch label={branchToggleLabel} open={item.defaultOpen}>
          {childNodes}
        </TodaeNav.Branch>
      </TodaeNav.Item>
    );
  }

  return (
    <TodaeNav.Item key={item.id}>
      {linkNode ?? (
        <TodaeNav.Link href="#" aria-current={item.current ? "page" : undefined}>
          {item.label}
        </TodaeNav.Link>
      )}
    </TodaeNav.Item>
  );
}

export function Nav(props: NavProps) {
  const { strings } = useGiwa();
  const {
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    children: _children,
  } = props;
  const rootClassName = ["giwa-nav", className].filter(Boolean).join(" ");
  const resolvedAriaLabel = ariaLabel ?? (ariaLabelledBy ? undefined : strings.navigation);

  if (props.groups !== undefined) {
    const {
      groups,
      items: _items,
      className: _cn,
      "aria-label": _al,
      "aria-labelledby": _alb,
      children: _c,
      ...rest
    } = props;

    return (
      <TodaeNav.Root
        {...rest}
        aria-label={resolvedAriaLabel}
        aria-labelledby={ariaLabelledBy}
        className={rootClassName}
      >
        {groups.map((group) => (
          <TodaeNav.Group key={group.id} label={group.label} aria-label={group["aria-label"]}>
            {group.items.map((item) => renderNavItem(item, strings.navigation))}
          </TodaeNav.Group>
        ))}
      </TodaeNav.Root>
    );
  }

  const {
    groups: _groups,
    items,
    className: _cn,
    "aria-label": _al,
    "aria-labelledby": _alb,
    children: _c,
    ...rest
  } = props;

  return (
    <TodaeNav.Root
      {...rest}
      aria-label={resolvedAriaLabel}
      aria-labelledby={ariaLabelledBy}
      className={rootClassName}
    >
      <TodaeNav.Group>
        {items.map((item) => renderNavItem(item, strings.navigation))}
      </TodaeNav.Group>
    </TodaeNav.Root>
  );
}

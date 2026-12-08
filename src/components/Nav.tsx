import { Nav as TodaeNav, type LinkRenderProps, type NavRootProps } from "@tounsoo/todae";
import {
  useCallback,
  useRef,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import { useGiwa } from "../providers/GiwaProvider";

type NavLeafAction =
  | {
      readonly href: string;
      readonly onSelect?: () => void;
      readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
      readonly render?: (props: LinkRenderProps) => ReactElement;
    }
  | {
      readonly href?: string;
      readonly onSelect: () => void;
      readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
      readonly render?: (props: LinkRenderProps) => ReactElement;
    }
  | {
      readonly href?: string;
      readonly onSelect?: () => void;
      readonly onClick: MouseEventHandler<HTMLAnchorElement>;
      readonly render?: (props: LinkRenderProps) => ReactElement;
    }
  | {
      readonly href?: string;
      readonly onSelect?: () => void;
      readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
      readonly render: (props: LinkRenderProps) => ReactElement;
    };

interface NavLinkItemBase {
  readonly id: string;
  readonly label: ReactNode;
  readonly current?: boolean;
  readonly branchLabel?: string;
  readonly defaultOpen?: boolean;
}

export type NavLinkItem = NavLinkItemBase &
  (
    | (NavLeafAction & {
        readonly children?: readonly NavLinkItem[];
      })
    | {
        readonly href?: string;
        readonly onSelect?: () => void;
        readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
        readonly render?: (props: LinkRenderProps) => ReactElement;
        readonly children: readonly [NavLinkItem, ...NavLinkItem[]];
      }
  );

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

function NavBranchNode({
  label,
  defaultOpen,
  children,
}: {
  label: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const initializedRef = useRef(false);
  const attachBranchRef = useCallback(
    (node: HTMLDetailsElement | null) => {
      if (!node || initializedRef.current) return;
      initializedRef.current = true;
      if (defaultOpen) {
        node.open = true;
      }
    },
    [defaultOpen],
  );

  return (
    <TodaeNav.Branch ref={attachBranchRef} label={label}>
      {children}
    </TodaeNav.Branch>
  );
}

function renderNavItem(item: NavLinkItem, fallbackBranchLabel: string): ReactElement {
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  const hasLink =
    item.href !== undefined ||
    item.onSelect !== undefined ||
    item.onClick !== undefined ||
    item.render !== undefined;

  const needsPreventDefault =
    !item.render && (Boolean(item.onSelect) || (item.href === undefined && Boolean(item.onClick)));

  const handleClick: MouseEventHandler<HTMLAnchorElement> | undefined =
    needsPreventDefault || item.onSelect || item.onClick
      ? (event) => {
          if (needsPreventDefault) {
            event.preventDefault();
          }
          item.onClick?.(event);
          item.onSelect?.();
        }
      : undefined;

  const linkNode = hasLink ? (
    <TodaeNav.Link
      href={item.render ? item.href : (item.href ?? "#")}
      render={item.render}
      aria-current={item.current ? "page" : undefined}
      onClick={handleClick}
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
        <NavBranchNode label={branchToggleLabel} defaultOpen={item.defaultOpen}>
          {childNodes}
        </NavBranchNode>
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
  const normalizedAriaLabel = ariaLabel?.trim() ? ariaLabel : undefined;
  const normalizedAriaLabelledBy = ariaLabelledBy?.trim() ? ariaLabelledBy : undefined;
  const resolvedAriaLabel =
    normalizedAriaLabel ?? (normalizedAriaLabelledBy ? undefined : strings.navigation);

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
        aria-labelledby={normalizedAriaLabelledBy}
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
      aria-labelledby={normalizedAriaLabelledBy}
      className={rootClassName}
    >
      <TodaeNav.Group>
        {items.map((item) => renderNavItem(item, strings.navigation))}
      </TodaeNav.Group>
    </TodaeNav.Root>
  );
}

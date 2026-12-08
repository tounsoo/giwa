import { Button, Menu, type ButtonVariant, type MenuRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";

export interface ActionMenuItem {
  readonly type?: "item";
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly shortcut?: string;
  readonly disabled?: boolean;
  readonly tone?: "default" | "critical";
  readonly onSelect: () => void;
}

export interface ActionMenuGroup {
  readonly type: "group";
  readonly id: string;
  readonly label: string;
  readonly items: readonly ActionMenuItem[];
}

export interface ActionMenuSeparator {
  readonly type: "separator";
  readonly id: string;
}

export type ActionMenuEntry = ActionMenuItem | ActionMenuGroup | ActionMenuSeparator;

export type ActionMenuProps = {
  items: readonly ActionMenuEntry[];
  trigger?: ReactNode;
  triggerIcon?: ReactNode;
  triggerLabel?: string;
  triggerVariant?: ButtonVariant;
  label?: string;
  disabled?: boolean;
  children?: never;
} & Omit<MenuRootProps, "children">;

function renderActionItem(item: ActionMenuItem) {
  return (
    <Menu.Item
      key={item.id}
      disabled={item.disabled}
      onSelect={item.onSelect}
      className={item.tone === "critical" ? "giwa-action-menu__item--critical" : undefined}
      data-giwa-tone={item.tone === "critical" ? "critical" : undefined}
    >
      {item.icon ? <Menu.ItemIcon>{item.icon}</Menu.ItemIcon> : null}
      {item.label}
      {item.shortcut ? <Menu.ItemShortcut>{item.shortcut}</Menu.ItemShortcut> : null}
    </Menu.Item>
  );
}

export function ActionMenu({
  items,
  trigger,
  triggerIcon,
  triggerLabel,
  triggerVariant,
  label,
  disabled = false,
  open,
  defaultOpen,
  onOpenChange,
}: ActionMenuProps) {
  const { strings } = useGiwa();
  const hasVisibleTrigger =
    hasSlotContent(trigger) && (typeof trigger !== "string" || trigger.trim().length > 0);
  const resolvedFallbackLabel = triggerLabel ?? strings.moreActions;
  const menuContentAriaLabel = label ?? triggerLabel;

  return (
    <Menu.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {hasVisibleTrigger ? (
        <Menu.Trigger
          variant={triggerVariant ?? "secondary"}
          aria-label={triggerLabel}
          disabled={disabled}
        >
          {hasSlotContent(triggerIcon) ? <Button.Icon>{triggerIcon}</Button.Icon> : null}
          {trigger}
        </Menu.Trigger>
      ) : (
        <Menu.Trigger
          variant={triggerVariant ?? "ghost"}
          aria-label={resolvedFallbackLabel}
          disabled={disabled}
        >
          <Button.Icon>
            {hasSlotContent(triggerIcon) ? triggerIcon : <span aria-hidden="true">⋯</span>}
          </Button.Icon>
        </Menu.Trigger>
      )}
      <Menu.Content
        {...(menuContentAriaLabel ? { "aria-label": menuContentAriaLabel } : {})}
        className="giwa-action-menu__content"
      >
        {items.map((entry) => {
          if (entry.type === "separator") {
            return <Menu.Separator key={entry.id} />;
          }
          if (entry.type === "group") {
            return (
              <Menu.Group key={entry.id} aria-label={entry.label}>
                <span
                  role="presentation"
                  aria-hidden="true"
                  className="giwa-action-menu__group-label"
                >
                  {entry.label}
                </span>
                {entry.items.map((item) => renderActionItem(item))}
              </Menu.Group>
            );
          }
          return renderActionItem(entry);
        })}
      </Menu.Content>
    </Menu.Root>
  );
}

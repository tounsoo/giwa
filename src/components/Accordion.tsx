import { Disclosure } from "@tounsoo/todae";
import {
  useCallback,
  useId,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

export interface AccordionItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export type AccordionType = "single" | "multiple";

export type AccordionProps = Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue"> & {
  items: readonly AccordionItem[];
  type?: AccordionType;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (openIds: string[]) => void;
  collapsible?: boolean;
};

export function Accordion({
  items,
  type = "single",
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
  className,
  ...rest
}: AccordionProps) {
  const groupName = useId();
  const isControlled = value !== undefined;
  const [internalOpenIds, setInternalOpenIds] = useState<readonly string[]>(() => {
    if (!defaultValue) return [];
    return type === "single" ? defaultValue.slice(0, 1) : [...defaultValue];
  });

  const openIds = isControlled ? (type === "single" ? value.slice(0, 1) : value) : internalOpenIds;

  const toggleItem = useCallback(
    (item: AccordionItem) => {
      if (item.disabled) return;
      const isCurrentlyOpen = openIds.includes(item.id);
      let nextIds: string[];
      if (type === "single") {
        if (isCurrentlyOpen) {
          if (!collapsible) return;
          nextIds = [];
        } else {
          nextIds = [item.id];
        }
      } else if (isCurrentlyOpen) {
        nextIds = openIds.filter((id) => id !== item.id);
      } else {
        nextIds = [...openIds, item.id];
      }

      if (!isControlled) {
        setInternalOpenIds(nextIds);
      }
      onValueChange?.(nextIds);
    },
    [collapsible, isControlled, onValueChange, openIds, type],
  );

  const handleSummaryClick = useCallback(
    (item: AccordionItem, event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      toggleItem(item);
    },
    [toggleItem],
  );

  const handleSummaryKeyDown = useCallback(
    (item: AccordionItem, event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleItem(item);
      }
    },
    [toggleItem],
  );

  const rootClassName = ["giwa-accordion", className].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} {...rest}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <Disclosure.Root
            key={item.id}
            name={type === "single" ? groupName : undefined}
            open={isOpen}
            className="giwa-accordion__item"
            data-disabled={item.disabled ? "true" : undefined}
          >
            <Disclosure.Summary
              aria-disabled={item.disabled ? "true" : undefined}
              tabIndex={item.disabled ? -1 : undefined}
              onClick={(event) => handleSummaryClick(item, event)}
              onKeyDown={(event) => handleSummaryKeyDown(item, event)}
            >
              {item.title}
            </Disclosure.Summary>
            <div className="giwa-accordion__panel">{item.content}</div>
          </Disclosure.Root>
        );
      })}
    </div>
  );
}

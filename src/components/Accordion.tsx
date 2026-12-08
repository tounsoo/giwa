import { Disclosure } from "@tounsoo/todae";
import {
  useCallback,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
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
  children?: never;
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
  const handledKeyToggleRef = useRef(false);
  const isControlled = value !== undefined;
  const [internalOpenIds, setInternalOpenIds] = useState<readonly string[]>(() => {
    if (!defaultValue) return [];
    return type === "single" ? defaultValue.slice(0, 1) : [...defaultValue];
  });

  const openIds = isControlled ? (type === "single" ? value.slice(0, 1) : value) : internalOpenIds;

  const commitNextIds = useCallback(
    (nextIds: string[]) => {
      if (!isControlled) {
        setInternalOpenIds(nextIds);
      }
      onValueChange?.(nextIds);
    },
    [isControlled, onValueChange],
  );

  const toggleItem = useCallback(
    (item: AccordionItem) => {
      if (item.disabled) return;
      const isCurrentlyOpen = openIds.includes(item.id);
      if (type === "single") {
        if (isCurrentlyOpen) {
          if (!collapsible) return;
          commitNextIds([]);
        } else {
          commitNextIds([item.id]);
        }
      } else if (isCurrentlyOpen) {
        commitNextIds(openIds.filter((id) => id !== item.id));
      } else {
        commitNextIds([...openIds, item.id]);
      }
    },
    [collapsible, commitNextIds, openIds, type],
  );

  const markKeyboardToggle = useCallback(() => {
    handledKeyToggleRef.current = true;
    queueMicrotask(() => {
      handledKeyToggleRef.current = false;
    });
  }, []);

  const handleSummaryClick = useCallback(
    (item: AccordionItem, event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      if (handledKeyToggleRef.current) {
        handledKeyToggleRef.current = false;
        return;
      }
      toggleItem(item);
    },
    [toggleItem],
  );

  const handleSummaryKeyDown = useCallback(
    (item: AccordionItem, event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (event.repeat) return;
        markKeyboardToggle();
        toggleItem(item);
      } else if (event.key === " ") {
        event.preventDefault();
      }
    },
    [markKeyboardToggle, toggleItem],
  );

  const handleSummaryKeyUp = useCallback(
    (item: AccordionItem, event: KeyboardEvent<HTMLElement>) => {
      if (event.key === " ") {
        event.preventDefault();
        markKeyboardToggle();
        toggleItem(item);
      }
    },
    [markKeyboardToggle, toggleItem],
  );

  const handleDetailsToggle = useCallback(
    (item: AccordionItem, event: SyntheticEvent<HTMLDetailsElement>) => {
      const domOpen = event.currentTarget.open;
      if (item.disabled) {
        if (domOpen) {
          event.currentTarget.open = false;
        }
        return;
      }
      const currentlyOpen = openIds.includes(item.id);
      if (domOpen === currentlyOpen) return;

      if (domOpen && !currentlyOpen) {
        commitNextIds(type === "single" ? [item.id] : [...openIds, item.id]);
      } else if (!domOpen && currentlyOpen) {
        if (type === "single" && !collapsible) {
          event.currentTarget.open = true;
          return;
        }
        commitNextIds(openIds.filter((id) => id !== item.id));
      }
    },
    [collapsible, commitNextIds, openIds, type],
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
            onToggle={(event) => handleDetailsToggle(item, event)}
            className="giwa-accordion__item"
            data-disabled={item.disabled ? "true" : undefined}
          >
            <Disclosure.Summary
              aria-disabled={item.disabled ? "true" : undefined}
              tabIndex={item.disabled ? -1 : undefined}
              onClick={(event) => handleSummaryClick(item, event)}
              onKeyDown={(event) => handleSummaryKeyDown(item, event)}
              onKeyUp={(event) => handleSummaryKeyUp(item, event)}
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

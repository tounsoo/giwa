import {
  Dialog,
  Field,
  Kbd,
  useHotkey,
  type DialogCloseReason,
  type DialogRootProps,
} from "@tounsoo/todae";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { Text } from "./Text";

export interface CommandPaletteItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly group?: string;
  readonly keywords?: readonly string[];
  readonly shortcut?: readonly string[];
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}

export type CommandPaletteCloseReason = DialogCloseReason | "select" | "hotkey";

export type CommandPaletteProps = Omit<
  DialogRootProps,
  "children" | "open" | "defaultOpen" | "onOpenChange" | "role"
> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: CommandPaletteCloseReason) => void;
  commands: readonly CommandPaletteItem[];
  shortcut?: string | readonly string[] | null;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  role?: never;
  children?: never;
};

interface CommandSection {
  readonly group: string | null;
  readonly items: readonly CommandPaletteItem[];
}

export function CommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  commands,
  shortcut,
  label,
  placeholder,
  emptyMessage,
  initialFocusRef,
  className,
  ...dialogProps
}: CommandPaletteProps) {
  const { strings } = useGiwa();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const isControlled = openProp !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const isOpen = isControlled ? openProp : internalOpen;

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setActiveId(null);
    }
  }, [isOpen]);

  const setPaletteOpen = useCallback(
    (nextOpen: boolean, reason: CommandPaletteCloseReason) => {
      if (!nextOpen) {
        setQuery("");
        setActiveId(null);
      }
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen, reason);
    },
    [isControlled, onOpenChange],
  );

  const normalizedShortcuts = Array.isArray(shortcut)
    ? shortcut.map((item) => item.trim()).filter((item) => item.length > 0)
    : typeof shortcut === "string"
      ? shortcut.trim()
      : shortcut;
  const hotkeyDisabled =
    normalizedShortcuts === null ||
    (typeof normalizedShortcuts === "string" && normalizedShortcuts.length === 0) ||
    (Array.isArray(normalizedShortcuts) && normalizedShortcuts.length === 0);
  const hotkeys: string | readonly string[] =
    normalizedShortcuts === undefined || normalizedShortcuts === null || hotkeyDisabled
      ? ["Meta+K", "Control+K"]
      : normalizedShortcuts;

  useHotkey(
    hotkeys,
    () => {
      setPaletteOpen(!isOpen, "hotkey");
    },
    { enabled: !hotkeyDisabled },
  );

  const { sections, orderedItems, enabledItems } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const filtered = trimmed
      ? commands.filter((cmd) => {
          if (cmd.label.toLowerCase().includes(trimmed)) return true;
          if (cmd.description && cmd.description.toLowerCase().includes(trimmed)) return true;
          if (cmd.group && cmd.group.toLowerCase().includes(trimmed)) return true;
          if (cmd.keywords?.some((kw) => kw.toLowerCase().includes(trimmed))) return true;
          return false;
        })
      : commands;

    const groupedMap = new Map<string | null, CommandPaletteItem[]>();
    for (const item of filtered) {
      const groupKey = item.group && item.group.trim().length > 0 ? item.group.trim() : null;
      const bucket = groupedMap.get(groupKey);
      if (bucket) {
        bucket.push(item);
      } else {
        groupedMap.set(groupKey, [item]);
      }
    }

    const builtSections: CommandSection[] = [];
    const flattened: CommandPaletteItem[] = [];
    for (const [group, items] of groupedMap.entries()) {
      builtSections.push({ group, items });
      for (const item of items) {
        flattened.push(item);
      }
    }

    return {
      sections: builtSections,
      orderedItems: flattened,
      enabledItems: flattened.filter((item) => !item.disabled),
    };
  }, [commands, query]);

  const effectiveActiveId = useMemo(() => {
    if (activeId && enabledItems.some((item) => item.id === activeId)) {
      return activeId;
    }
    return enabledItems[0]?.id ?? null;
  }, [activeId, enabledItems]);

  const handleSelectItem = useCallback(
    (item: CommandPaletteItem) => {
      if (item.disabled) return;
      item.onSelect();
      setPaletteOpen(false, "select");
    },
    [setPaletteOpen],
  );

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing || event.keyCode === 229) {
        return;
      }
      const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (event.key === "ArrowDown" && !hasModifier) {
        event.preventDefault();
        if (enabledItems.length === 0) return;
        const idx = enabledItems.findIndex((item) => item.id === effectiveActiveId);
        const next = enabledItems[(idx + 1) % enabledItems.length];
        if (next) setActiveId(next.id);
      } else if (event.key === "ArrowUp" && !hasModifier) {
        event.preventDefault();
        if (enabledItems.length === 0) return;
        const idx = enabledItems.findIndex((item) => item.id === effectiveActiveId);
        const next = enabledItems[(idx - 1 + enabledItems.length) % enabledItems.length];
        if (next) setActiveId(next.id);
      } else if (event.key === "Home" && !hasModifier) {
        event.preventDefault();
        const first = enabledItems[0];
        if (first) setActiveId(first.id);
      } else if (event.key === "End" && !hasModifier) {
        event.preventDefault();
        const last = enabledItems[enabledItems.length - 1];
        if (last) setActiveId(last.id);
      } else if (event.key === "Enter" && !hasModifier) {
        if (event.repeat) return;
        if (!effectiveActiveId) return;
        const target = enabledItems.find((item) => item.id === effectiveActiveId);
        if (target) {
          event.preventDefault();
          handleSelectItem(target);
        }
      }
    },
    [effectiveActiveId, enabledItems, handleSelectItem],
  );

  const resolvedLabel = label ?? strings.commandPaletteLabel;
  const resolvedPlaceholder = placeholder ?? strings.commandPalettePlaceholder;
  const activeDomId = effectiveActiveId ? `${listboxId}-${effectiveActiveId}` : undefined;
  const rootClassName = ["giwa-command-palette", className].filter(Boolean).join(" ");

  const renderCommandOption = (item: CommandPaletteItem): ReactNode => {
    const isSelected = item.id === effectiveActiveId;
    return (
      <div
        key={item.id}
        id={`${listboxId}-${item.id}`}
        role="option"
        aria-selected={isSelected}
        aria-disabled={item.disabled || undefined}
        data-active={isSelected ? "true" : undefined}
        data-disabled={item.disabled ? "true" : undefined}
        className="giwa-command-palette__option"
        onMouseEnter={() => {
          if (!item.disabled) setActiveId(item.id);
        }}
        onClick={() => handleSelectItem(item)}
      >
        <div className="giwa-command-palette__option-text">
          <span className="giwa-command-palette__option-label">{item.label}</span>
          {item.description ? (
            <span className="giwa-command-palette__option-desc">{item.description}</span>
          ) : null}
        </div>
        {item.shortcut && item.shortcut.length > 0 ? (
          <Kbd.Root aria-hidden="true" className="giwa-command-palette__shortcut">
            {item.shortcut.map((keyLabel, index) => (
              <Kbd.Root key={`${keyLabel}-${String(index)}`}>{keyLabel}</Kbd.Root>
            ))}
          </Kbd.Root>
        ) : null}
      </div>
    );
  };

  return (
    <Dialog.Root
      {...dialogProps}
      aria-label={resolvedLabel}
      role="dialog"
      open={isOpen}
      initialFocusRef={initialFocusRef ?? inputRef}
      onOpenChange={(nextOpen, reason) => setPaletteOpen(nextOpen, reason)}
      className={rootClassName}
    >
      <Dialog.Body className="giwa-command-palette__body">
        <Field.Root className="giwa-command-palette__search">
          <Field.TextInput
            ref={inputRef}
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              setActiveId(null);
            }}
            placeholder={resolvedPlaceholder}
            role="combobox"
            aria-expanded={isOpen && orderedItems.length > 0}
            aria-controls={orderedItems.length > 0 ? listboxId : undefined}
            aria-activedescendant={orderedItems.length > 0 ? activeDomId : undefined}
            aria-autocomplete="list"
            aria-label={resolvedLabel}
            onKeyDown={handleInputKeyDown}
          />
        </Field.Root>

        {orderedItems.length === 0 ? (
          <div role="status" aria-live="polite" className="giwa-command-palette__empty">
            <Text textRole="caption" tone="muted">
              {emptyMessage ?? strings.commandPaletteEmpty}
            </Text>
          </div>
        ) : (
          <div
            id={listboxId}
            role="listbox"
            aria-label={resolvedLabel}
            className="giwa-command-palette__list"
          >
            {sections.map((section) =>
              section.group ? (
                <div
                  key={section.group}
                  role="group"
                  aria-label={section.group}
                  className="giwa-command-palette__group"
                >
                  <div
                    role="presentation"
                    aria-hidden="true"
                    className="giwa-command-palette__group-label"
                  >
                    {section.group}
                  </div>
                  {section.items.map(renderCommandOption)}
                </div>
              ) : (
                <div key="__ungrouped" role="presentation">
                  {section.items.map(renderCommandOption)}
                </div>
              ),
            )}
          </div>
        )}
      </Dialog.Body>
    </Dialog.Root>
  );
}

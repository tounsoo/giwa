import {
  Badge,
  Button,
  ChipList,
  Menu,
  Stack,
  Toolbar,
  useAnnouncer,
  useFocusHandoff,
  VisuallyHidden,
  type BadgeTone,
  type StackRootProps,
} from "@tounsoo/todae";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { Text } from "./Text";

export interface FilterFacetOption {
  readonly value: string;
  readonly label: string;
  readonly tone?: BadgeTone;
}

export interface FilterFacet {
  readonly key: string;
  readonly label: string;
  readonly options: readonly FilterFacetOption[];
}

export type FilterValues = Readonly<Record<string, readonly string[]>>;

export type FilterBarProps = {
  readonly facets: readonly FilterFacet[];
  readonly value: FilterValues;
  readonly onValueChange: (next: FilterValues) => void;
  readonly totalCount?: number;
  readonly filteredCount?: number;
  readonly toolbarLabel?: string;
  readonly clearLabel?: string;
  readonly onClearAll?: () => void;
} & Omit<StackRootProps, "children" | "gap">;

interface ActiveChipEntry {
  readonly facetKey: string;
  readonly facetLabel: string;
  readonly value: string;
  readonly optionLabel: string;
  readonly tone?: BadgeTone;
}

export function FilterBar({
  facets,
  value,
  onValueChange,
  totalCount,
  filteredCount,
  toolbarLabel,
  clearLabel,
  onClearAll,
  className,
  ref,
  ...rest
}: FilterBarProps) {
  const { strings } = useGiwa();
  const announce = useAnnouncer();
  const firstFilterRef = useRef<HTMLButtonElement>(null);
  const chipsHandoffRef = useFocusHandoff({ to: firstFilterRef });
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const activeChips = useMemo<ActiveChipEntry[]>(() => {
    const entries: ActiveChipEntry[] = [];
    for (const facet of facets) {
      const selected = value[facet.key] ?? [];
      for (const opt of facet.options) {
        if (selected.includes(opt.value)) {
          entries.push({
            facetKey: facet.key,
            facetLabel: facet.label,
            value: opt.value,
            optionLabel: opt.label,
            tone: opt.tone,
          });
        }
      }
    }
    return entries;
  }, [facets, value]);

  const signature = `${activeChips.map((c) => `${c.facetKey}:${c.value}`).join("|")}|${String(filteredCount)}|${String(totalCount)}`;
  const lastAnnouncedRef = useRef(signature);

  useEffect(() => {
    if (openMenu !== null || filteredCount === undefined || totalCount === undefined) {
      return;
    }
    const timer = setTimeout(() => {
      if (lastAnnouncedRef.current === signature) return;
      lastAnnouncedRef.current = signature;
      announce(
        filteredCount === 0 ? strings.noResults : strings.showingResults(filteredCount, totalCount),
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [announce, filteredCount, openMenu, signature, strings, totalCount]);

  const handleToggleOption = useCallback(
    (facetKey: string, optionValue: string, checked: boolean) => {
      const current = value[facetKey] ?? [];
      const nextList = checked
        ? current.includes(optionValue)
          ? current
          : [...current, optionValue]
        : current.filter((v) => v !== optionValue);
      onValueChange({
        ...value,
        [facetKey]: nextList,
      });
    },
    [onValueChange, value],
  );

  const handleClearAll = useCallback(() => {
    if (onClearAll) {
      onClearAll();
      return;
    }
    const cleared: Record<string, readonly string[]> = {};
    for (const facet of facets) {
      cleared[facet.key] = [];
    }
    onValueChange(cleared);
  }, [facets, onClearAll, onValueChange]);

  const handleMenuOpenChange = useCallback((facetKey: string, open: boolean) => {
    setOpenMenu((prev) => (open ? facetKey : prev === facetKey ? null : prev));
  }, []);

  const rootClassName = ["giwa-filter-bar", className].filter(Boolean).join(" ");

  return (
    <Stack.Root ref={ref} gap="condensed" className={rootClassName} {...rest}>
      <Toolbar.Root aria-label={toolbarLabel ?? strings.filters}>
        {facets.map((facet, index) => {
          const selected = value[facet.key] ?? [];
          const count = selected.length;
          return (
            <Menu.Root
              key={facet.key}
              onOpenChange={(open) => handleMenuOpenChange(facet.key, open)}
            >
              <Menu.Trigger ref={index === 0 ? firstFilterRef : undefined} variant="secondary">
                {facet.label}
                {count > 0 ? (
                  <Badge.Root>
                    <span aria-hidden="true">{count}</span>
                    <VisuallyHidden.Root>{strings.selectedCount(count)}</VisuallyHidden.Root>
                  </Badge.Root>
                ) : null}
              </Menu.Trigger>
              <Menu.Content aria-label={facet.label}>
                {facet.options.map((option) => (
                  <Menu.CheckboxItem
                    key={option.value}
                    checked={selected.includes(option.value)}
                    onCheckedChange={(checked) =>
                      handleToggleOption(facet.key, option.value, checked)
                    }
                  >
                    {option.label}
                  </Menu.CheckboxItem>
                ))}
              </Menu.Content>
            </Menu.Root>
          );
        })}
      </Toolbar.Root>

      {activeChips.length > 0 ? (
        <section
          ref={chipsHandoffRef}
          aria-label={strings.activeFilters}
          className="giwa-filter-bar__chips"
        >
          <ChipList.Root
            aria-label={strings.activeFilters}
            chips={activeChips.map((c) => `${c.facetLabel}: ${c.optionLabel}`)}
            getKey={(chipLabel, idx) => {
              const entry = activeChips[idx];
              return entry ? `${entry.facetKey}:${entry.value}` : chipLabel;
            }}
            getTone={(_, idx) => activeChips[idx]?.tone ?? "neutral"}
            onRemove={(idx) => {
              const entry = activeChips[idx];
              if (entry) {
                handleToggleOption(entry.facetKey, entry.value, false);
              }
            }}
          />
          <Button.Root type="button" variant="ghost" onClick={handleClearAll}>
            {clearLabel ?? strings.clearAll}
          </Button.Root>
        </section>
      ) : null}

      {filteredCount !== undefined && totalCount !== undefined ? (
        <Text textRole="caption" tone="muted">
          {strings.showingResults(filteredCount, totalCount)}
        </Text>
      ) : null}
    </Stack.Root>
  );
}

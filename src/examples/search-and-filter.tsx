import { Button, Card, Field, OptionList, Stack } from "@tounsoo/todae";
import { useMemo, useState } from "react";
import {
  EmptyState,
  FilterBar,
  FormField,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  type FilterFacet,
  type FilterValues,
  type GiwaLocale,
  type GiwaStatus,
} from "../index";

export interface SearchAndFilterExampleProps {
  readonly locale?: GiwaLocale;
}

interface CatalogItem {
  readonly id: string;
  readonly scope: "all" | "sermons" | "glossary";
  readonly title: string;
  readonly summary: string;
  readonly status: GiwaStatus;
}

const ITEMS: readonly CatalogItem[] = [
  {
    id: "item-1",
    scope: "sermons",
    title: "Sunday Worship — Romans 8",
    summary: "Bilingual transcript with theology glossary lock active.",
    status: "live",
  },
  {
    id: "item-2",
    scope: "glossary",
    title: "Sanctification (성화)",
    summary: "Verified doctrine entry reviewed by pastoral committee.",
    status: "staging",
  },
  {
    id: "item-3",
    scope: "sermons",
    title: "Good Friday Meditation",
    summary: "Draft outline queued for Korean caption sync.",
    status: "draft",
  },
];

const COPY = {
  en: {
    pageTitle: "Search & Discovery",
    pageDescription: "Search across transcripts and glossary entries by scope and review status.",
    searchLabel: "Search transcripts & glossary",
    searchPlaceholder: "Try 'Romans' or 'Sanctification'...",
    scopeAriaLabel: "Collection scope",
    scopes: [
      { value: "all", label: "All collections", detail: "Everything" },
      { value: "sermons", label: "Sermon archives", detail: "2 items" },
      { value: "glossary", label: "Glossary terms", detail: "1 item" },
    ],
    statusLabel: "Status",
    statuses: [
      { value: "live", label: "Live" },
      { value: "staging", label: "Staging" },
      { value: "draft", label: "Draft" },
    ],
    emptyTitle: "No matching items",
    emptyDescription: "Adjust your search phrase, scope, or status filters to inspect records.",
    resetLabel: "Reset search and filters",
  },
  ko: {
    pageTitle: "통합 검색과 필터",
    pageDescription: "설교 아카이브와 용어집 항목을 범위 및 상태 조건으로 빠르게 찾습니다.",
    searchLabel: "설교 및 용어 검색",
    searchPlaceholder: "'Romans' 또는 '성화'를 입력해 보세요...",
    scopeAriaLabel: "검색 범위",
    scopes: [
      { value: "all", label: "전체 컬렉션", detail: "모두" },
      { value: "sermons", label: "설교 아카이브", detail: "2건" },
      { value: "glossary", label: "용어집 항목", detail: "1건" },
    ],
    statusLabel: "상태",
    statuses: [
      { value: "live", label: "운영 중" },
      { value: "staging", label: "스테이징" },
      { value: "draft", label: "초안" },
    ],
    emptyTitle: "검색 결과가 없습니다",
    emptyDescription: "검색어, 범위 또는 상태 필터를 초기화하면 전체 항목을 볼 수 있습니다.",
    resetLabel: "검색 및 필터 초기화",
  },
} as const;

export function SearchAndFilterExample({ locale = "en" }: SearchAndFilterExampleProps) {
  const t = COPY[locale];
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [filters, setFilters] = useState<FilterValues>({});

  const facets: readonly FilterFacet[] = useMemo(
    () => [
      {
        key: "status",
        label: t.statusLabel,
        options: t.statuses.map((item) => ({ value: item.value, label: item.label })),
      },
    ],
    [t.statusLabel, t.statuses],
  );

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const statusFilter = filters["status"] ?? [];
    return ITEMS.filter((item) => {
      if (scope !== "all" && item.scope !== scope) return false;
      if (statusFilter.length > 0 && !statusFilter.includes(item.status)) return false;
      if (!normalized) return true;
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.summary.toLowerCase().includes(normalized)
      );
    });
  }, [filters, query, scope]);

  function handleResetAll() {
    setQuery("");
    setScope("all");
    setFilters({});
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader headingLevel="h1" title={t.pageTitle} description={t.pageDescription} />
        <Stack.Root gap="normal">
          <FormField label={t.searchLabel} id="search-pattern-query">
            <Field.TextInput
              type="search"
              value={query}
              placeholder={t.searchPlaceholder}
              onValueChange={setQuery}
            />
          </FormField>

          <OptionList.Root
            aria-label={t.scopeAriaLabel}
            selectionMode="single"
            value={scope}
            onValueChange={setScope}
          >
            {t.scopes.map((opt) => (
              <OptionList.Option key={opt.value} value={opt.value}>
                {opt.label}
                <OptionList.OptionDetail>{opt.detail}</OptionList.OptionDetail>
              </OptionList.Option>
            ))}
          </OptionList.Root>

          <FilterBar
            facets={facets}
            value={filters}
            onValueChange={setFilters}
            filteredCount={filteredItems.length}
            totalCount={ITEMS.length}
            onClearAll={() => setFilters({})}
          />

          {filteredItems.length === 0 ? (
            <EmptyState
              title={t.emptyTitle}
              description={t.emptyDescription}
              action={
                <Button.Root type="button" variant="secondary" onClick={handleResetAll}>
                  {t.resetLabel}
                </Button.Root>
              }
            />
          ) : (
            <Stack.Root gap="condensed">
              {filteredItems.map((item) => (
                <Card.Root key={item.id}>
                  <Card.Body>
                    <Stack.Root gap="condensed">
                      <Stack.Root direction="row" justify="between" align="center">
                        <Text textRole="title" as="h2">
                          {item.title}
                        </Text>
                        <StatusBadge status={item.status} />
                      </Stack.Root>
                      <Text textRole="body">{item.summary}</Text>
                    </Stack.Root>
                  </Card.Body>
                </Card.Root>
              ))}
            </Stack.Root>
          )}
        </Stack.Root>
      </main>
    </GiwaProvider>
  );
}

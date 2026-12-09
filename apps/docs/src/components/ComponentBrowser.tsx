"use client";

import { Badge, Button, Card, EmptyState, Grid, Link, Stack, Text, TextInput } from "@tounsoo/giwa";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { useDocs } from "./DocsShell";

export interface ComponentSummaryItem {
  readonly name: string;
  readonly category: string;
  readonly summary: string;
}

export interface ComponentBrowserProps {
  readonly components: readonly ComponentSummaryItem[];
}

export function ComponentBrowser({ components }: ComponentBrowserProps) {
  const { locale } = useDocs();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of components) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [components]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return components.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        item.summary.toLowerCase().includes(needle)
      );
    });
  }, [components, query, selectedCategory]);

  const searchLabel = locale === "ko" ? "컴포넌트 검색" : "Search components";
  const searchPlaceholder =
    locale === "ko"
      ? "이름, 카테고리 또는 설명으로 검색…"
      : "Filter by name, category, or summary…";
  const allLabel =
    locale === "ko" ? `전체 (${String(components.length)})` : `All (${String(components.length)})`;

  return (
    <Stack gap="section">
      <div className="giwa-docs-filter-controls">
        <TextInput
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={query}
          onValueChange={setQuery}
        />
        <div
          className="giwa-docs-category-bar"
          role="group"
          aria-label={locale === "ko" ? "카테고리 필터" : "Category filter"}
        >
          <Button
            type="button"
            variant={selectedCategory === "all" ? "primary" : "secondary"}
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
          >
            {allLabel}
          </Button>
          {categories.map(([category, count]) => (
            <Button
              key={category}
              type="button"
              variant={selectedCategory === category ? "primary" : "secondary"}
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {`${category} (${String(count)})`}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={locale === "ko" ? "일치하는 컴포넌트가 없습니다" : "No matching components"}
          description={
            locale === "ko"
              ? "검색어 또는 카테고리 필터를 초기화해 주세요."
              : "Clear your search query or select a different category."
          }
          action={
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
            >
              {locale === "ko" ? "필터 초기화" : "Reset filters"}
            </Button>
          }
        />
      ) : (
        <Grid minItemSize="16rem" gap="card">
          {filtered.map((item) => (
            <Card
              key={item.name}
              title={item.name}
              titleAs="h2"
              headerActions={<Badge tone="neutral">{item.category}</Badge>}
              footer={
                <Link
                  href={`/components/${item.name}`}
                  render={(props) => <NextLink {...props} href={`/components/${item.name}`} />}
                >
                  {locale === "ko" ? "문서 보기" : "View API docs"}
                </Link>
              }
            >
              <Text textRole="body">{item.summary}</Text>
            </Card>
          ))}
        </Grid>
      )}
    </Stack>
  );
}

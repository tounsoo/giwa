"use client";

import { Badge, Card, Grid, Link, PageHeader, Stack, Text } from "@tounsoo/giwa";
import NextLink from "next/link";
import type { ExampleId } from "../lib/exampleRegistry";
import { useDocs } from "./DocsShell";

export interface PatternSummaryItem {
  readonly id: ExampleId;
  readonly tier: "v0" | "v1";
  readonly title: { readonly en: string; readonly ko: string };
  readonly summary: string;
  readonly components: readonly string[];
}

export function PatternIndexView({
  patterns,
}: {
  readonly patterns: readonly PatternSummaryItem[];
}) {
  const { locale } = useDocs();

  return (
    <Stack gap="section">
      <PageHeader
        headingLevel="h1"
        kicker={locale === "ko" ? "패턴 라이브러리" : "PATTERN LIBRARY"}
        title={locale === "ko" ? "이중 언어 UI 패턴 (9종)" : "Bilingual Patterns (9)"}
        description={
          locale === "ko"
            ? "영문 및 국문 사양 문서와 실행 가능한 React 예제를 함께 제공합니다."
            : "Opinionated product patterns with English/Korean guidance, accessibility contracts, and runnable TSX examples."
        }
      />

      <Grid minItemSize="18rem" gap="card">
        {patterns.map((pattern) => (
          <Card
            key={pattern.id}
            title={locale === "ko" ? pattern.title.ko : pattern.title.en}
            titleAs="h2"
            headerActions={
              <Badge tone={pattern.tier === "v0" ? "info" : "neutral"}>{pattern.tier}</Badge>
            }
            footer={
              <Link
                href={`/patterns/${pattern.id}`}
                render={(props) => <NextLink {...props} href={`/patterns/${pattern.id}`} />}
              >
                {locale === "ko" ? "사양 및 예제 보기" : "Open pattern & live example"}
              </Link>
            }
          >
            <Stack gap="normal">
              <Text textRole="body">{pattern.summary}</Text>
              <div className="giwa-docs-tag-row">
                {pattern.components.slice(0, 5).map((comp) => (
                  <Badge key={comp} tone="neutral">
                    {comp}
                  </Badge>
                ))}
              </div>
            </Stack>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}

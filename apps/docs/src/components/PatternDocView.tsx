"use client";

import { Badge, Breadcrumbs, Card, Link, PageHeader, Stack, Tabs, Text } from "@tounsoo/giwa";
import NextLink from "next/link";
import type { ExampleEntry } from "../lib/exampleRegistry";
import { useDocs } from "./DocsShell";
import { ExampleCanvas } from "./ExampleCanvas";

export interface PatternDocViewProps {
  readonly tier: "v0" | "v1";
  readonly title: { readonly en: string; readonly ko: string };
  readonly summary: string;
  readonly components: readonly string[];
  readonly rules: readonly string[];
  readonly enHtml: string;
  readonly koHtml: string;
  readonly example: ExampleEntry;
}

export function PatternDocView({
  tier,
  title,
  summary,
  components,
  rules,
  enHtml,
  koHtml,
  example,
}: PatternDocViewProps) {
  const { locale, setLocale, resolvedAppearance } = useDocs();

  return (
    <Stack gap="section">
      <Breadcrumbs
        items={[
          {
            label: locale === "ko" ? "패턴" : "Patterns",
            href: "/patterns",
            render: (props) => <NextLink {...props} href="/patterns" />,
          },
          {
            label: locale === "ko" ? title.ko : title.en,
            current: true,
          },
        ]}
      />

      <PageHeader
        headingLevel="h1"
        kicker={tier.toUpperCase()}
        title={locale === "ko" ? title.ko : title.en}
        description={summary}
      />

      <Card title={locale === "ko" ? "사용 컴포넌트 및 규칙" : "Components & Lint Rules"}>
        <Stack gap="normal">
          <div className="giwa-docs-tag-row">
            {components.map((comp) => (
              <Link
                key={comp}
                href={`/components/${comp}`}
                className="giwa-docs-tag-link"
                render={(props) => <NextLink {...props} href={`/components/${comp}`} />}
              >
                <Badge tone="neutral">{comp}</Badge>
              </Link>
            ))}
          </div>
          <div className="giwa-docs-tag-row">
            {rules.map((rule) => (
              <Badge key={rule} tone="info">
                {rule}
              </Badge>
            ))}
          </div>
        </Stack>
      </Card>

      <ExampleCanvas example={example} locale={locale} appearance={resolvedAppearance} />

      <Card title={locale === "ko" ? "패턴 사양 (한글 / 영문)" : "Pattern Specification (EN / KO)"}>
        <Tabs
          listLabel={locale === "ko" ? "문서 언어" : "Documentation language"}
          value={locale}
          onValueChange={(next) => setLocale(next === "ko" ? "ko" : "en")}
          items={[
            {
              value: "en",
              label: "English",
              content: (
                <div className="giwa-docs-prose" dangerouslySetInnerHTML={{ __html: enHtml }} />
              ),
            },
            {
              value: "ko",
              label: "한국어",
              content: (
                <div
                  className="giwa-docs-prose"
                  lang="ko"
                  dangerouslySetInnerHTML={{ __html: koHtml }}
                />
              ),
            },
          ]}
        />
      </Card>

      <Text textRole="caption" tone="muted">
        {example.filePath}
      </Text>
    </Stack>
  );
}

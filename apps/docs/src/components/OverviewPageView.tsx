"use client";

import { Badge, Card, Code, Grid, Link, PageHeader, Stack, Text } from "@tounsoo/giwa";
import NextLink from "next/link";
import { CopyButton } from "./CopyButton";
import { useDocs } from "./DocsShell";

export interface OverviewStats {
  readonly version: string;
  readonly todaeVersion: string;
  readonly componentCount: number;
  readonly patternCount: number;
  readonly ruleCount: number;
  readonly tokenCount: number;
}

export function OverviewPageView({ stats }: { readonly stats: OverviewStats }) {
  const { locale } = useDocs();
  const installCommand = "pnpm add @tounsoo/giwa react@^19 react-dom@^19";

  return (
    <Stack gap="section">
      <PageHeader
        headingLevel="h1"
        kicker={
          locale === "ko" ? `@tounsoo/giwa v${stats.version}` : `@tounsoo/giwa v${stats.version}`
        }
        title={
          locale === "ko"
            ? "프로덕트 팀과 AI 에이전트를 위한 Giwa 디자인 시스템"
            : "Opinionated React Design System on @tounsoo/todae"
        }
        description={
          locale === "ko"
            ? "단일 패키지 @tounsoo/giwa, --giwa-* DTCG 토큰, 영/한 이중 언어 패턴 및 멀티 린터 가드레일을 제공합니다."
            : "Self-contained @tounsoo/giwa components, --giwa-* DTCG tokens, bilingual EN/KO patterns, runnable examples, and multi-linter enforcement."
        }
        actions={
          <CopyButton
            text={installCommand}
            label={locale === "ko" ? "설치 명령 복사" : "Copy install"}
            ariaLabel={locale === "ko" ? "설치 명령 복사" : "Copy install command"}
            copiedLabel={locale === "ko" ? "복사됨" : "Copied"}
            failedLabel={locale === "ko" ? "복사 실패" : "Copy failed"}
          />
        }
      />

      <Card
        title={locale === "ko" ? "빠른 시작 (단독 설치)" : "Quick Start (Standalone Consumer)"}
        description={
          locale === "ko"
            ? "@tounsoo/todae를 직접 설치할 필요 없이 @tounsoo/giwa/styles.css 하나만 가져옵니다."
            : "Install @tounsoo/giwa with zero direct @tounsoo/todae dependency or pass-through primitives."
        }
      >
        <Stack gap="normal">
          <pre className="giwa-docs-code-block">
            <code>{`${installCommand}\n\nimport "@tounsoo/giwa/styles.css";\nimport { Button, GiwaProvider } from "@tounsoo/giwa";`}</code>
          </pre>
          <div className="giwa-docs-tag-row">
            <Badge tone="info">{`${String(stats.componentCount)} Components`}</Badge>
            <Badge tone="success">{`${String(stats.patternCount)} EN/KO Patterns`}</Badge>
            <Badge tone="neutral">{`${String(stats.ruleCount)} Lint Rules`}</Badge>
            <Badge tone="neutral">{`${String(stats.tokenCount)} Tokens`}</Badge>
          </div>
        </Stack>
      </Card>

      <Grid minItemSize="16rem" gap="card">
        <Card
          title={locale === "ko" ? "컴포넌트 레퍼런스" : "Components Reference"}
          footer={
            <Link href="/components" render={(props) => <NextLink {...props} href="/components" />}>
              {locale === "ko"
                ? "61개 컴포넌트 보기"
                : `Browse all ${String(stats.componentCount)} components`}
            </Link>
          }
        >
          <Text textRole="body">
            {locale === "ko"
              ? "접근성 계약, props, 규칙 및 import 스니펫이 포함된 61개 컴포넌트 문서를 제공합니다."
              : "Strictly typed wrappers composing @tounsoo/todae without primitive escape hatches."}
          </Text>
        </Card>

        <Card
          title={locale === "ko" ? "이중 언어 패턴 & 실행 예제" : "Bilingual Patterns & Examples"}
          footer={
            <Link href="/patterns" render={(props) => <NextLink {...props} href="/patterns" />}>
              {locale === "ko" ? "9개 패턴 탐색" : `Explore ${String(stats.patternCount)} patterns`}
            </Link>
          }
        >
          <Text textRole="body">
            {locale === "ko"
              ? "영문·국문 사양 문서와 axe-core 0 위반이 검증된 라이브 예제를 확인하세요."
              : "Complete EN/KO specs paired with interactive, axe-verified TSX pattern examples."}
          </Text>
        </Card>

        <Card
          title={locale === "ko" ? "테마 플레이그라운드" : "Theme Playground"}
          footer={
            <Link href="/playground" render={(props) => <NextLink {...props} href="/playground" />}>
              {locale === "ko" ? "--giwa-* 토큰 편집" : "Customize & export DTCG tokens"}
            </Link>
          }
        >
          <Text textRole="body">
            {locale === "ko"
              ? "브랜드 OKLCH 색상, IBM Plex 글꼴, 레이아웃 간격 및 APCA Lc 대비를 실시간 편집하고 DTCG JSON으로 내보냅니다."
              : "Tune OKLCH hue, typography, and --giwa-* spacing with live light/dark APCA verification and DTCG 2025.10 export."}
          </Text>
        </Card>
      </Grid>

      <Card title={locale === "ko" ? "에이전트용 정적 인덱스" : "Machine-Readable Endpoints"}>
        <Stack gap="inline" direction="row" className="giwa-docs-tag-row">
          <Link href="/llms.txt">
            <Code>/llms.txt</Code>
          </Link>
          <Link href="/manifest.json">
            <Code>/manifest.json</Code>
          </Link>
          <Link href="/tokens.catalog.json">
            <Code>/tokens.catalog.json</Code>
          </Link>
        </Stack>
      </Card>
    </Stack>
  );
}

"use client";

import { Badge, Breadcrumbs, Card, PageHeader, Stack, Text } from "@tounsoo/giwa";
import NextLink from "next/link";
import { CopyButton } from "./CopyButton";
import { useDocs } from "./DocsShell";

export interface ComponentDocViewProps {
  readonly name: string;
  readonly category: string;
  readonly summary: string;
  readonly rules?: readonly string[];
  readonly requiredProps?: readonly string[];
  readonly docHtml: string;
}

export function ComponentDocView({
  name,
  category,
  summary,
  rules,
  requiredProps,
  docHtml,
}: ComponentDocViewProps) {
  const { locale } = useDocs();
  const importSnippet = `import { ${name} } from "@tounsoo/giwa";`;

  return (
    <Stack gap="section">
      <Breadcrumbs
        items={[
          {
            label: locale === "ko" ? "컴포넌트" : "Components",
            href: "/components",
            render: (props) => <NextLink {...props} href="/components" />,
          },
          {
            label: name,
            current: true,
          },
        ]}
      />

      <PageHeader
        headingLevel="h1"
        kicker={category}
        title={name}
        description={summary}
        actions={
          <CopyButton
            text={importSnippet}
            label={locale === "ko" ? "import 복사" : "Copy import"}
            ariaLabel={
              locale === "ko" ? `${name} import 복사` : `Copy import statement for ${name}`
            }
            copiedLabel={locale === "ko" ? "복사됨" : "Copied"}
            failedLabel={locale === "ko" ? "복사 실패" : "Copy failed"}
          />
        }
      />

      {rules && rules.length > 0 ? (
        <div className="giwa-docs-tag-row">
          {rules.map((rule) => (
            <Badge key={rule} tone="info">
              {rule}
            </Badge>
          ))}
        </div>
      ) : null}

      {requiredProps && requiredProps.length > 0 ? (
        <Card title={locale === "ko" ? "필수 Props" : "Required Props"}>
          <Text textRole="body">{requiredProps.join(", ")}</Text>
        </Card>
      ) : null}

      <Card>
        <div className="giwa-docs-prose" dangerouslySetInnerHTML={{ __html: docHtml }} />
      </Card>
    </Stack>
  );
}

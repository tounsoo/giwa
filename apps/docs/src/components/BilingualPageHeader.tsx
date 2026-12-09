"use client";

import { PageHeader } from "@tounsoo/giwa";
import { useDocs } from "./DocsShell";

export interface BilingualPageHeaderProps {
  readonly kickerEn: string;
  readonly kickerKo: string;
  readonly titleEn: string;
  readonly titleKo: string;
  readonly descriptionEn: string;
  readonly descriptionKo: string;
}

export function BilingualPageHeader({
  kickerEn,
  kickerKo,
  titleEn,
  titleKo,
  descriptionEn,
  descriptionKo,
}: BilingualPageHeaderProps) {
  const { locale } = useDocs();
  return (
    <PageHeader
      headingLevel="h1"
      kicker={locale === "ko" ? kickerKo : kickerEn}
      title={locale === "ko" ? titleKo : titleEn}
      description={locale === "ko" ? descriptionKo : descriptionEn}
    />
  );
}

import type { Metadata } from "next";
import { BilingualPageHeader } from "../../../components/BilingualPageHeader";
import { ComponentBrowser } from "../../../components/ComponentBrowser";
import { DocsPageSection } from "../../../components/DocsPageSection";
import { getAllComponents } from "../../../lib/content";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Search and filter all 61 @tounsoo/giwa components with categories, props, and lint rules.",
};

export default function ComponentsPage() {
  const components = getAllComponents().map(({ name, category, summary }) => ({
    name,
    category,
    summary,
  }));

  return (
    <DocsPageSection>
      <BilingualPageHeader
        kickerEn="COMPONENT CATALOG"
        kickerKo="컴포넌트 카탈로그"
        titleEn="Components (61)"
        titleKo="컴포넌트 (61종)"
        descriptionEn="Opinionated wrappers exported directly from @tounsoo/giwa. Search by name, category, or behavior."
        descriptionKo="@tounsoo/giwa에서 직접 내보내는 오피니언네이티드 컴포넌트 61종입니다. 이름, 카테고리 또는 동작으로 검색하세요."
      />
      <ComponentBrowser components={components} />
    </DocsPageSection>
  );
}

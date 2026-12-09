import type { Metadata } from "next";
import { BilingualPageHeader } from "../../../components/BilingualPageHeader";
import { DocsPageSection } from "../../../components/DocsPageSection";
import { ExampleShowcase } from "../../../components/ExampleShowcase";
import { getAllExamples } from "../../../lib/content";

export const metadata: Metadata = {
  title: "Examples",
  description: "Interactive live previews and standalone TSX source for all 9 Giwa examples.",
};

export default function ExamplesPage() {
  const examples = getAllExamples();
  return (
    <DocsPageSection>
      <BilingualPageHeader
        kickerEn="RUNNABLE EXAMPLES"
        kickerKo="실행 가능한 예제"
        titleEn="Canonical Examples Gallery (9)"
        titleKo="표준 예제 갤러리 (9종)"
        descriptionEn="Every example imports @tounsoo/giwa directly without any direct @tounsoo/todae dependency."
        descriptionKo="모든 예제는 @tounsoo/todae를 직접 참조하지 않고 @tounsoo/giwa만을 사용해 단독 실행됩니다."
      />
      <ExampleShowcase examples={examples} />
    </DocsPageSection>
  );
}

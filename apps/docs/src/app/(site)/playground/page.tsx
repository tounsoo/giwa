import type { Metadata } from "next";
import { BilingualPageHeader } from "../../../components/BilingualPageHeader";
import { DocsPageSection } from "../../../components/DocsPageSection";
import { ThemePlayground } from "../../../components/ThemePlayground";

export const metadata: Metadata = {
  title: "Theme Playground",
  description:
    "Tune --giwa-* OKLCH brand accent hue, chroma, EN/KO IBM Plex typography, layout role scale, APCA Lc contrast, and export DTCG 2025.10 tokens.",
};

export default function PlaygroundPage() {
  return (
    <DocsPageSection>
      <BilingualPageHeader
        kickerEn="INTERACTIVE TOKEN STUDIO"
        kickerKo="인터랙티브 토큰 스튜디오"
        titleEn="--giwa-* Theme Playground"
        titleKo="--giwa-* 테마 플레이그라운드"
        descriptionEn="Customize brand accent OKLCH hue/chroma, bilingual IBM Plex fonts, and layout role scales with real-time light/dark APCA Lc checks and DTCG 2025.10 export."
        descriptionKo="브랜드 포인트 OKLCH 색상/채도, 한영 IBM Plex 글꼴, 레이아웃 스케일을 조정하고 라이트/다크 APCA Lc 대비 검증 및 DTCG 2025.10 토큰을 내보내세요."
      />
      <ThemePlayground />
    </DocsPageSection>
  );
}

import type { Metadata } from "next";
import { PatternIndexView } from "../../../components/PatternIndexView";
import { getAllPatterns } from "../../../lib/content";

export const metadata: Metadata = {
  title: "Patterns",
  description:
    "Bilingual English and Korean UI patterns built with @tounsoo/giwa components and lint rules.",
};

export default function PatternsPage() {
  const patterns = getAllPatterns().map(({ id, tier, title, summary, components }) => ({
    id,
    tier,
    title,
    summary,
    components,
  }));

  return <PatternIndexView patterns={patterns} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatternDocView } from "../../../../components/PatternDocView";
import { getAllPatterns, getPatternDoc } from "../../../../lib/content";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ id: string }> {
  return getAllPatterns().map((pattern) => ({ id: pattern.id }));
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const doc = getPatternDoc(id);
  if (!doc) {
    return { title: "Pattern Not Found" };
  }
  return {
    title: doc.title.en,
    description: doc.summary,
  };
}

export default async function PatternDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  const doc = getPatternDoc(id);
  if (!doc) {
    notFound();
  }

  return (
    <PatternDocView
      id={doc.id}
      tier={doc.tier}
      title={doc.title}
      summary={doc.summary}
      components={doc.components}
      rules={doc.rules}
      enHtml={doc.enHtml}
      koHtml={doc.koHtml}
      example={{
        id: doc.id,
        tier: doc.tier,
        title: doc.title,
        summary: doc.summary,
        filePath: doc.examplePath,
        code: doc.exampleCode,
      }}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentDocView } from "../../../../components/ComponentDocView";
import { getAllComponents, getComponentDoc } from "../../../../lib/content";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ name: string }> {
  return getAllComponents().map((item) => ({ name: item.name }));
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly name: string }>;
}): Promise<Metadata> {
  const { name } = await params;
  const doc = getComponentDoc(name);
  if (!doc) {
    return { title: "Component Not Found" };
  }
  return {
    title: doc.name,
    description: doc.summary,
  };
}

export default async function ComponentDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly name: string }>;
}) {
  const { name } = await params;
  const doc = getComponentDoc(name);
  if (!doc) {
    notFound();
  }

  return (
    <ComponentDocView
      name={doc.name}
      category={doc.category}
      summary={doc.summary}
      rules={doc.relatedRules}
      requiredProps={doc.requiredProps}
      docHtml={doc.docHtml}
    />
  );
}

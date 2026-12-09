import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewFrame } from "../../../components/PreviewFrame";
import { getAllExamples } from "../../../lib/content";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ id: string }> {
  return getAllExamples().map((example) => ({ id: example.id }));
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const entry = getAllExamples().find((item) => item.id === id);
  if (!entry) {
    return { title: "Preview Not Found" };
  }
  return {
    title: `${entry.title.en} Preview`,
    description: entry.summary,
  };
}

export default async function ExamplePreviewPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  const entry = getAllExamples().find((item) => item.id === id);
  if (!entry) {
    notFound();
  }

  return <PreviewFrame id={entry.id} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAnswers } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { answerGraph } from "@/lib/schema/answers";
import { JsonLd } from "@/components/JsonLd";
import { AnswerPage } from "@/components/answers/AnswerPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAnswers().map((a) => ({ slug: a.data.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const a = getAnswers().find((x) => x.data.slug === slug);
  if (!a) return { title: "Patient answers" };
  return buildMetadata({
    path: `/answers/${a.data.slug}/`,
    title: a.data.title,
    description: a.data.description,
    type: "article",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = getAnswers().find((x) => x.data.slug === slug);
  if (!a) notFound();
  return (
    <>
      <AnswerPage answer={a} />
      <JsonLd graph={answerGraph(a.data)} />
    </>
  );
}

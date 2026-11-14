import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { articleGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ArticlePage } from "@/components/journal/ArticlePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.data.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticles().find((x) => x.data.slug === slug);
  if (!a) return { title: "Journal" };
  return buildMetadata({
    path: `/journal/${a.data.slug}/`,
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
  const a = getArticles().find((x) => x.data.slug === slug);
  if (!a) notFound();
  return (
    <>
      <ArticlePage article={a} />
      <JsonLd graph={articleGraph(a.data)} />
    </>
  );
}

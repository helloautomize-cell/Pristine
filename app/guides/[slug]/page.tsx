import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGuides } from "@/lib/content/guides";
import { buildMetadata } from "@/lib/seo";
import { guideGraph } from "@/lib/schema/guides";
import { JsonLd } from "@/components/JsonLd";
import { GuidePage } from "@/components/guides/GuidePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.data.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuides().find((x) => x.data.slug === slug);
  if (!g) return { title: "Patient guides" };
  return buildMetadata({
    path: `/guides/${g.data.slug}/`,
    title: g.data.title,
    description: g.data.description,
    type: "article",
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGuides().find((x) => x.data.slug === slug);
  if (!g) notFound();
  return (
    <>
      <GuidePage guide={g} />
      <JsonLd graph={guideGraph(g.data)} />
    </>
  );
}

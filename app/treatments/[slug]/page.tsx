import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHubs, getTreatments } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { hubGraph, treatmentGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { HubPage } from "@/components/treatments/HubPage";
import { TreatmentPage } from "@/components/treatments/TreatmentPage";

export const dynamicParams = false;

export function generateStaticParams() {
  const hubs = getHubs().data.hubs.map((h) => ({ slug: h.slug }));
  const treatments = getTreatments().map((t) => ({ slug: t.data.slug }));
  return [...hubs, ...treatments];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = getHubs().data.hubs.find((h) => h.slug === slug);
  if (hub) {
    return buildMetadata({
      path: `/treatments/${slug}/`,
      title: hub.title,
      description: hub.description,
    });
  }
  const t = getTreatments().find((x) => x.data.slug === slug);
  if (!t) return { title: "Treatments" };
  return buildMetadata({
    path: `/treatments/${slug}/`,
    title: t.data.title,
    description: t.data.description,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = getHubs().data.hubs.find((h) => h.slug === slug);
  if (hub) {
    return (
      <>
        <HubPage hub={hub} />
        <JsonLd graph={hubGraph(hub)} />
      </>
    );
  }
  const entry = getTreatments().find((t) => t.data.slug === slug);
  if (!entry) notFound();
  return (
    <>
      <TreatmentPage entry={entry} />
      <JsonLd graph={treatmentGraph(entry.data)} />
    </>
  );
}

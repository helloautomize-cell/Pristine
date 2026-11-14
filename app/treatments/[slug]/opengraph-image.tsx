import { getHubs, getTreatments } from "@/lib/content";
import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "Treatment at Pristine Poliklinic, Jaipur";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const dynamicParams = false;

export function generateStaticParams() {
  const hubs = getHubs().data.hubs.map((h) => ({ slug: h.slug }));
  const treatments = getTreatments().map((t) => ({ slug: t.data.slug }));
  return [...hubs, ...treatments];
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = getHubs().data.hubs.find((h) => h.slug === slug);
  if (hub) {
    return ogImage({
      kicker: "Treatments at Pristine",
      title: hub.name,
      sub: "Planned after an examination by Dr. Divya Sahai.",
    });
  }
  const t = getTreatments().find((x) => x.data.slug === slug);
  return ogImage({
    kicker: "Treatments at Pristine",
    title: t ? t.data.name : "Treatments",
    sub: "Planned after an examination by Dr. Divya Sahai.",
  });
}

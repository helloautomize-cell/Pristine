import { getArticles } from "@/lib/content";
import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "Article by Dr. Divya Sahai, Pristine Poliklinic";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.data.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = getArticles().find((x) => x.data.slug === slug);
  return ogImage({
    kicker: a ? a.data.category : "Journal",
    title: a ? a.data.h1 : "Journal",
    sub: "Dr. Divya Sahai",
    withDoctor: false,
  });
}

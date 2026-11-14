import { notFound } from "next/navigation";
import { getHubs, getTreatments } from "@/lib/content";
import { pageMarkdown } from "@/lib/llms";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    ...getHubs().data.hubs.map((h) => ({ slug: h.slug })),
    ...getTreatments().map((t) => ({ slug: t.data.slug })),
  ];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const md = pageMarkdown(`/treatments/${slug}/`);
  if (md === null) notFound();
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

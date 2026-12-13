import { notFound } from "next/navigation";
import { getGuides } from "@/lib/content/guides";
import { guideBlock } from "@/lib/guides-llms";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.data.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!getGuides().some((g) => g.data.slug === slug)) notFound();
  return new Response(guideBlock(slug) + "\n", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

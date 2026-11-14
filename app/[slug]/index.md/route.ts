import { notFound } from "next/navigation";
import { mirrorRoutes, pageMarkdown } from "@/lib/llms";

export const dynamic = "force-static";

export function generateStaticParams() {
  return mirrorRoutes()
    .filter((p) => /^\/[^/]+\/$/.test(p))
    .map((p) => ({ slug: p.replace(/\//g, "") }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const md = pageMarkdown(`/${slug}/`);
  if (md === null) notFound();
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

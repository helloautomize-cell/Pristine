import { pageMarkdown } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(pageMarkdown("/") ?? "", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

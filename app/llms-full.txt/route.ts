import { llmsFullTxt } from "@/lib/llms";
import { guidesFullText } from "@/lib/guides-llms";

export const dynamic = "force-static";

export function GET() {
  const body = `${llmsFullTxt()}\n---\n\n${guidesFullText()}\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

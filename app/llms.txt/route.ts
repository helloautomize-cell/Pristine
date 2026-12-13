import { llmsTxt } from "@/lib/llms";
import { guidesLlmsSection } from "@/lib/guides-llms";

export const dynamic = "force-static";

export function GET() {
  const base = llmsTxt();
  const section = guidesLlmsSection();
  const body = base.includes("\n## Optional")
    ? base.replace("\n## Optional", `\n${section}\n\n## Optional`)
    : `${base}\n${section}\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

import { env } from "@/lib/env";
import { getGuide, getGuides } from "@/lib/content/guides";

const SITE = env.SITE_URL;

const plain = (s: string) =>
  s
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, "$1")
    .trim();

const shift = (md: string) => md.replace(/^(#{1,5}) /gm, "#$1 ");

/** "## Patient guides" section for llms.txt. */
export function guidesLlmsSection(): string {
  return [
    "## Patient guides",
    "",
    `- [All patient guides](${SITE}/guides/): in-depth guides reviewed by Dr. Divya Sahai`,
    ...getGuides().map(
      (g) => `- [${plain(g.data.h1)}](${SITE}/guides/${g.data.slug}/): ${plain(g.data.description)}`,
    ),
  ].join("\n");
}

/** Full Markdown block for one guide (llms-full.txt and the page's index.md). */
export function guideBlock(slug: string): string {
  const { data: g, body } = getGuide(slug);
  const out: string[] = [
    `## ${plain(g.h1)}`,
    "",
    `URL: ${SITE}/guides/${g.slug}/  `,
    `By Dr. Divya Sahai. Published ${g.datePublished}, medically reviewed ${g.lastReviewed}.`,
    "",
    plain(g.answer),
    "",
    plain(shift(body)),
    "",
    "### Frequently asked questions",
    "",
    ...g.faqs.flatMap((f) => [`**${plain(f.q)}** ${plain(f.a)}`, ""]),
  ];
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function guidesFullText(): string {
  return getGuides()
    .map((g) => guideBlock(g.data.slug))
    .join("\n\n---\n\n");
}

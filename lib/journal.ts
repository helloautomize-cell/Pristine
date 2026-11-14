import { getArticles, type Entry } from "@/lib/content";
import type { ArticleData } from "@/lib/content/schema";
import { ARTICLE_PULL } from "@/lib/content/extras";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type TocItem = { id: string; text: string };

/**
 * Articles newest-first by datePublished. Articles whose date is still
 * [CONFIRM] sort last, in stable file order.
 */
export function sortedArticles(): Entry<ArticleData>[] {
  const all = getArticles();
  const dated = all
    .filter((a) => DATE_RE.test(a.data.datePublished))
    .sort((a, b) => b.data.datePublished.localeCompare(a.data.datePublished));
  const pending = all.filter((a) => !DATE_RE.test(a.data.datePublished));
  return [...dated, ...pending];
}

/** "2025-08-11" -> "11 Aug 2025" | "11 August 2025"; null for [CONFIRM]. */
export function fmtDate(
  d: string,
  style: "short" | "long" = "short",
): string | null {
  if (!DATE_RE.test(d)) return null;
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: style === "short" ? "short" : "long",
    year: "numeric",
  });
}

/** H2s of a rendered markdown body, for the sticky table of contents. */
export function tocFromHtml(html: string): TocItem[] {
  const items: TocItem[] = [];
  for (const m of html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)) {
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    if (text) items.push({ id: m[1], text });
  }
  return items;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Body transforms matching the article design reference:
 *  - the pull-quote paragraph becomes <div class="pull">
 *  - a bold-only paragraph followed by a text paragraph becomes .callout
 * The "In brief" box is prepended by the page, inside .body.
 */
export function decorateArticleHtml(slug: string, html: string): string {
  let out = html.replace(
    /<p><strong>([^<]+)<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/g,
    '<div class="callout"><b>$1</b><p>$2</p></div>',
  );
  const pull = ARTICLE_PULL[slug];
  if (pull) {
    out = out.replace(
      new RegExp(`<p>${esc(pull)}</p>`),
      `<div class="pull">${pull}</div>`,
    );
  }
  return out;
}

/** Category slug used by the journal filter chips (data-f / data-g). */
export function catKey(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

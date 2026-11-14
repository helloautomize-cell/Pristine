import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import { getDoctor, getTreatment } from "@/lib/content";
import type { ArticleData } from "@/lib/content/schema";
import {
  ARTICLE_H1_ACCENT,
  ARTICLE_TREATMENTS,
} from "@/lib/content/extras";
import {
  decorateArticleHtml,
  fmtDate,
  sortedArticles,
  tocFromHtml,
} from "@/lib/journal";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { TreatmentCard } from "@/components/TreatmentCard";
import { PostCard } from "@/components/journal/PostCard";
import { ReadProgress } from "@/components/journal/ReadProgress";
import { ConfirmText } from "@/components/ConfirmChip";

const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PLUS_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>';

/** h1 with masked lines: plain part, then the serif accent tail. */
function ArticleH1({ h1, tail }: { h1: string; tail: string | undefined }) {
  const ends = !!tail && h1.endsWith(tail);
  const prefix = ends ? h1.slice(0, h1.length - tail.length).trim() : "";
  if (!prefix)
    return (
      <h1 className="ih1" id="h1">
        <span className="ln">
          <span>
            <span className="serif">{h1}</span>
          </span>
        </span>
      </h1>
    );
  return (
    <h1 className="ih1" id="h1">
      <span className="ln">
        <span>{prefix}</span>
      </span>
      <span className="ln">
        <span>
          <span className="serif">{tail}</span>
        </span>
      </span>
    </h1>
  );
}

/** Full article page, matching the article design reference. */
export function ArticlePage({ article }: { article: Entry<ArticleData> }) {
  const a = article.data;
  const doctor = getDoctor().data;
  const pub = fmtDate(a.datePublished);
  const mod = fmtDate(a.dateModified, "long");

  const toc = tocFromHtml(article.html);
  const faqHtml = a.faqs.length
    ? `<h2 id="common-questions">Common questions</h2>` +
      a.faqs
        .map(
          (f) =>
            `<details class="qa"><summary>${escHtml(f.q)}<span class="pm" aria-hidden="true">${PLUS_SVG}</span></summary><div class="ans"><div><p>${escHtml(f.a)}</p></div></div></details>`,
        )
        .join("")
    : "";
  if (a.faqs.length)
    toc.push({ id: "common-questions", text: "Common questions" });

  const brief = `<div class="brief" data-answer><small>In brief</small><p>${escHtml(a.inBrief)}</p></div>`;
  const review =
    `<div class="review" style="margin-top:50px">` +
    `<img src="${doctor.images.avatar}" alt="" width="64" height="64" style="object-position:50% 15%">` +
    `<div><b>Written and reviewed by ${doctor.name}</b>` +
    `<span>This article is general information and does not replace a consultation.</span></div></div>`;
  const body = brief + decorateArticleHtml(a.slug, article.html) + faqHtml + review;

  const related = (ARTICLE_TREATMENTS[a.slug] ?? []).map((s) =>
    getTreatment(s),
  );
  const keep = sortedArticles()
    .filter((x) => x.data.slug !== a.slug)
    .slice(0, 3);

  return (
    <InnerFx>
      <ReadProgress />
      <section className="art-h" aria-labelledby="h1">
        <div className="wrap">
          <div data-hero>
            <Crumbs
              items={[
                { label: "Journal", href: "/journal/" },
                { label: a.category },
              ]}
            />
          </div>
          <ArticleH1 h1={a.h1} tail={ARTICLE_H1_ACCENT[a.slug]} />
          <div className="by" data-hero>
            <Image
              src={doctor.images.avatar}
              alt=""
              width={52}
              height={52}
              style={{ objectPosition: "50% 15%" }}
            />
            <div>
              <b>{`${doctor.name}, ${doctor.credentials}`}</b>
              <span>
                Published{" "}
                {pub ?? <ConfirmText text={a.datePublished} />} &middot; Updated{" "}
                {mod} &middot; {a.readingTime} read
              </span>
            </div>
          </div>
        </div>
      </section>

      <figure className="art-cover">
        <Image
          src={a.image}
          alt={a.imageAlt}
          fill
          sizes="100vw"
          style={{ height: "120%", objectFit: "cover" }}
          priority
        />
      </figure>

      <div className="art">
        <nav className="toc" aria-label="In this article">
          <span className="bar" aria-hidden="true" />
          <small>In this article</small>
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`}>
              {t.text}
            </a>
          ))}
        </nav>
        <article className="body" dangerouslySetInnerHTML={{ __html: body }} />
      </div>

      {related.length > 0 && (
        <section className="sec" aria-labelledby="rt-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <Eyebrow>Mentioned in this article</Eyebrow>
                <Heading level={2} id="rt-h" style={{ marginTop: 16 }}>
                  {"Related *treatments*"}
                </Heading>
              </div>
              <Link className="btn btn-ghost" href="/treatments/">
                All treatments
              </Link>
            </div>
            <div className="related" data-stagger>
              {related.map((r) => (
                <TreatmentCard key={r.data.slug} treatment={r.data} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec tint" aria-labelledby="mo-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>Journal</Eyebrow>
              <Heading level={2} id="mo-h" style={{ marginTop: 16 }}>
                {"Keep *reading*"}
              </Heading>
            </div>
            <Link className="btn btn-ghost" href="/journal/">
              All articles
            </Link>
          </div>
          <div className="jgrid" data-stagger>
            {keep.map((x) => (
              <PostCard key={x.data.slug} article={x} filter={false} />
            ))}
          </div>
        </div>
      </section>

      <CtaBlock heading={a.cta.heading} text={a.cta.text} waTitle={a.h1} />
    </InnerFx>
  );
}

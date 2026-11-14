import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { journalGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import Image from "next/image";
import Link from "next/link";
import { sortedArticles, catKey, fmtDate } from "@/lib/journal";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { JournalFx } from "@/components/journal/JournalFx";
import { PostCard } from "@/components/journal/PostCard";

export const metadata: Metadata = buildMetadata({
  path: "/journal/",
  title: "Skin and Hair Journal by Dr. Divya Sahai",
  description:
    "Plain-language articles on skin, hair and aesthetic treatments, written and reviewed by Dr. Divya Sahai, Pristine Poliklinic, Jaipur.",
});

export default function JournalPage() {
  const articles = sortedArticles();
  const [featured, ...rest] = articles;
  const cats = [
    ...new Map(
      rest.map((a) => [catKey(a.data.category), a.data.category] as const),
    ).entries(),
  ];
  const fdate = featured ? fmtDate(featured.data.datePublished) : null;
  return (
    <InnerFx>
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: "Journal" }]} />
          </div>
          <div className="ph-grid">
            <h1 className="ih1" id="h1">
              <span className="ln">
                <span>Notes from</span>
              </span>
              <span className="ln">
                <span>
                  <span className="serif">the clinic.</span>
                </span>
              </span>
            </h1>
            <p className="lede" data-answer data-hero style={{ margin: "0 0 10px" }}>
              Plain-language articles by Dr. Divya Sahai on the questions
              patients ask most. For information only; your own skin needs an
              examination.
            </p>
          </div>
        </div>
      </section>
      <JournalFx>
        <section className="sec" aria-label="Articles" style={{ paddingTop: 0 }}>
          <div className="wrap">
            {featured && (
              <article className="feat" data-rv>
                <figure>
                  <Image
                    src={featured.data.image}
                    alt={featured.data.imageAlt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 55vw"
                    priority
                  />
                </figure>
                <div className="bd">
                  <span className="cat">
                    Featured &middot; {featured.data.category}
                  </span>
                  <h2>{featured.data.h1}</h2>
                  <p>{featured.data.excerpt}</p>
                  <span className="meta">
                    Dr. Divya Sahai
                    {fdate && <> &middot; {fdate}</>} &middot;{" "}
                    {featured.data.readingTime} read
                  </span>
                  <Link
                    href={`/journal/${featured.data.slug}/`}
                    aria-label={`Read: ${featured.data.title}`}
                  />
                </div>
              </article>
            )}
            <div
              className="filters"
              role="group"
              aria-label="Filter articles"
              style={{ marginTop: 60 }}
            >
              <button type="button" aria-pressed="true" data-f="all">
                All
              </button>
              {cats.map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed="false"
                  data-f={key}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="jgrid" id="jgrid" data-stagger>
              {rest.map((a) => (
                <PostCard key={a.data.slug} article={a} />
              ))}
            </div>
          </div>
        </section>
      </JournalFx>
      <CtaBlock
        heading="Have a question *we missed?*"
        text="Send it on WhatsApp. If many people ask, Dr. Divya will answer it here."
        waTitle="a journal question"
      />
      <JsonLd graph={journalGraph()} />
    </InnerFx>
  );
}

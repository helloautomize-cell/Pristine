import Link from "next/link";
import type { Entry } from "@/lib/content";
import { getDoctor, getTreatment } from "@/lib/content";
import { clusterGuides, type GuideData } from "@/lib/content/guides";
import { decorateArticleHtml, fmtDate, tocFromHtml } from "@/lib/journal";
import { siteConfig } from "@/lib/site-config";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { ReadProgress } from "@/components/journal/ReadProgress";
import { GuideCard } from "@/components/guides/GuideCard";
import { GuideBadge } from "@/components/guides/GuideIcon";

const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PLUS_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>';

function GuideH1({ h1, tail }: { h1: string; tail: string }) {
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

/** Patient guide page: journal article layout, icon in place of photos. */
export function GuidePage({ guide }: { guide: Entry<GuideData> }) {
  const g = guide.data;
  const doctor = getDoctor().data;
  const pub = fmtDate(g.datePublished);
  const rev = fmtDate(g.lastReviewed, "long");
  const d = siteConfig.doctor;
  const ad = siteConfig.address;

  const toc = tocFromHtml(guide.html);

  const tx = g.treatments.map((s) => getTreatment(s).data);
  const txHtml = tx.length
    ? `<h2 id="related-treatments">Related treatments at Pristine Poliklinic</h2><ul>` +
      tx
        .map(
          (t) =>
            `<li><a href="/treatments/${t.slug}/">${escHtml(t.name)}</a>: ${escHtml(t.lede)}</li>`,
        )
        .join("") +
      `</ul>`
    : "";
  if (tx.length) toc.push({ id: "related-treatments", text: "Related treatments" });

  const faqHtml = g.faqs.length
    ? `<h2 id="frequently-asked-questions">Frequently asked questions</h2>` +
      g.faqs
        .map(
          (f) =>
            `<details class="qa"><summary>${escHtml(f.q)}<span class="pm" aria-hidden="true">${PLUS_SVG}</span></summary><div class="ans"><div><p>${escHtml(f.a)}</p></div></div></details>`,
        )
        .join("")
    : "";
  if (g.faqs.length)
    toc.push({ id: "frequently-asked-questions", text: "Frequently asked questions" });

  const brief = `<div class="brief" data-answer><small>Quick answer</small><p>${escHtml(g.answer)}</p></div>`;
  const nap =
    `<div class="callout" style="margin-top:50px"><b>${escHtml(siteConfig.name)}, ${escHtml(d.name)}, ${escHtml(d.credentials)}</b>` +
    `<p>${escHtml(ad.streetAddress)}, ${escHtml(ad.addressLocality)}, ${escHtml(ad.addressRegion)} ${escHtml(ad.postalCode)}. ` +
    `Phone and WhatsApp: +91 ${escHtml(siteConfig.phone.display)}. ${escHtml(siteConfig.hours.display)}. ` +
    `Languages: English, Hindi and Rajasthani.</p></div>`;
  const review =
    `<div class="review" style="margin-top:20px">` +
    `<div><b>Medically reviewed by ${escHtml(d.name)}, MDS (Oral &amp; Maxillofacial Surgery), FFAC</b>` +
    `<span>${escHtml(d.registrationCouncil)} Reg. No. ${escHtml(d.registrationNumber)}. Reviewed on ${rev}. ` +
    `This guide is for information and is not a substitute for an in-person consultation.</span></div></div>`;
  const body =
    brief + decorateArticleHtml(g.slug, guide.html) + txHtml + faqHtml + nap + review;

  const series = clusterGuides(g.category).filter((x) => x.data.slug !== g.slug);

  return (
    <InnerFx>
      <ReadProgress />
      <section className="art-h" aria-labelledby="h1">
        <div className="wrap">
          <div data-hero>
            <Crumbs
              items={[
                { label: "Patient guides", href: "/guides/" },
                { label: g.category },
              ]}
            />
          </div>
          <GuideH1 h1={g.h1} tail={g.h1Accent} />
          <div className="by" data-hero>
            <GuideBadge name={g.icon} size={52} />
            <div>
              <b>{`${doctor.name}, ${doctor.credentials}`}</b>
              <span>
                Published {pub} &middot; Medically reviewed {rev} &middot;{" "}
                {g.readingTime} read
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="art">
        <nav className="toc" aria-label="In this guide">
          <span className="bar" aria-hidden="true" />
          <small>In this guide</small>
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`}>
              {t.text}
            </a>
          ))}
        </nav>
        <article className="body" dangerouslySetInnerHTML={{ __html: body }} />
      </div>

      {series.length > 0 && (
        <section className="sec tint" aria-labelledby="mo-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <Eyebrow>Patient guides</Eyebrow>
                <Heading level={2} id="mo-h" style={{ marginTop: 16 }}>
                  {"More in this *series*"}
                </Heading>
              </div>
              <Link className="btn btn-ghost" href="/guides/">
                All guides
              </Link>
            </div>
            <div className="jgrid" data-stagger>
              {series.map((x) => (
                <GuideCard key={x.data.slug} guide={x} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBlock heading={g.cta.heading} text={g.cta.text} waTitle={g.h1} />
    </InnerFx>
  );
}

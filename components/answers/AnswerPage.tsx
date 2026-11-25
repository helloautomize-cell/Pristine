import Link from "next/link";
import type { Entry } from "@/lib/content";
import { getDoctor, getTreatment } from "@/lib/content";
import type { AnswerData } from "@/lib/content/schema";
import { decorateArticleHtml, fmtDate, tocFromHtml } from "@/lib/journal";
import { moreAnswers } from "@/lib/answers";
import { siteConfig } from "@/lib/site-config";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { ReadProgress } from "@/components/journal/ReadProgress";
import { AnswerCard } from "@/components/answers/AnswerCard";

const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PLUS_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>';

/** h1 with masked lines: plain part, then the serif accent tail. */
function AnswerH1({ h1, tail }: { h1: string; tail: string }) {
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

/**
 * Patient answer page. Same layout and classes as a journal article,
 * text only: no cover photo and no avatars. The answer capsule sits
 * first in the body ([data-answer]) so it is the first thing read.
 */
export function AnswerPage({ answer }: { answer: Entry<AnswerData> }) {
  const a = answer.data;
  const doctor = getDoctor().data;
  const pub = fmtDate(a.datePublished);
  const rev = fmtDate(a.lastReviewed, "long");
  const d = siteConfig.doctor;
  const ad = siteConfig.address;

  const toc = tocFromHtml(answer.html);

  const tx = a.treatments.map((s) => getTreatment(s).data);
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

  const faqHtml = a.faqs.length
    ? `<h2 id="common-questions">Common questions</h2>` +
      a.faqs
        .map(
          (f) =>
            `<details class="qa"><summary>${escHtml(f.q)}<span class="pm" aria-hidden="true">${PLUS_SVG}</span></summary><div class="ans"><div><p>${escHtml(f.a)}</p></div></div></details>`,
        )
        .join("")
    : "";
  if (a.faqs.length) toc.push({ id: "common-questions", text: "Common questions" });

  const brief = `<div class="brief" data-answer><small>The short answer</small><p>${escHtml(a.answer)}</p></div>`;
  const nap =
    `<div class="callout" style="margin-top:50px"><b>${escHtml(siteConfig.name)}, ${escHtml(d.name)}, ${escHtml(d.credentials)}</b>` +
    `<p>${escHtml(ad.streetAddress)}, ${escHtml(ad.addressLocality)}, ${escHtml(ad.addressRegion)} ${escHtml(ad.postalCode)}. ` +
    `Phone and WhatsApp: +91 ${escHtml(siteConfig.phone.display)}. ${escHtml(siteConfig.hours.display)}. ` +
    `Languages: English, Hindi and Rajasthani. Established ${escHtml(siteConfig.foundingYear)}.</p></div>`;
  const review =
    `<div class="review" style="margin-top:20px">` +
    `<div><b>Medically reviewed by ${escHtml(d.name)}, MDS (Oral &amp; Maxillofacial Surgery), FFAC</b>` +
    `<span>${escHtml(d.registrationCouncil)} Reg. No. ${escHtml(d.registrationNumber)}. Reviewed on ${rev}. ` +
    `This page was prepared with AI assistance and reviewed by the doctor. It is for information and is not a substitute for an in-person consultation.</span></div></div>`;
  const body =
    brief + decorateArticleHtml(a.slug, answer.html) + txHtml + faqHtml + nap + review;

  const keep = moreAnswers(a.slug, a.category, 3);

  return (
    <InnerFx>
      <ReadProgress />
      <section className="art-h" aria-labelledby="h1">
        <div className="wrap">
          <div data-hero>
            <Crumbs
              items={[
                { label: "Patient answers", href: "/answers/" },
                { label: a.category },
              ]}
            />
          </div>
          <AnswerH1 h1={a.h1} tail={a.h1Accent} />
          <div className="by" data-hero>
            <div>
              <b>{`${doctor.name}, ${doctor.credentials}`}</b>
              <span>
                Published {pub} &middot; Medically reviewed {rev} &middot;{" "}
                {a.readingTime} read
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="art">
        <nav className="toc" aria-label="On this page">
          <span className="bar" aria-hidden="true" />
          <small>On this page</small>
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`}>
              {t.text}
            </a>
          ))}
        </nav>
        <article className="body" dangerouslySetInnerHTML={{ __html: body }} />
      </div>

      <section className="sec tint" aria-labelledby="mo-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>Patient answers</Eyebrow>
              <Heading level={2} id="mo-h" style={{ marginTop: 16 }}>
                {"More *answers*"}
              </Heading>
            </div>
            <Link className="btn btn-ghost" href="/answers/">
              All answers
            </Link>
          </div>
          <div className="jgrid" data-stagger>
            {keep.map((x) => (
              <AnswerCard key={x.data.slug} answer={x} filter={false} />
            ))}
          </div>
        </div>
      </section>

      <CtaBlock heading={a.cta.heading} text={a.cta.text} waTitle={a.h1} />
    </InnerFx>
  );
}

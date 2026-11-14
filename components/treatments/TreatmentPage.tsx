import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import { getArticle, getTreatment } from "@/lib/content";
import type { TreatmentData } from "@/lib/content/schema";
import {
  ALSO_CALLED,
  HOW_ACCENT,
  RELATED_ARTICLES,
  SFIG_CAPTIONS,
} from "@/lib/content/extras";
import { Crumbs } from "@/components/Crumbs";
import { Glance } from "@/components/Glance";
import { Faq } from "@/components/Faq";
import { ReviewerBox } from "@/components/ReviewerBox";
import { EmergencyNote } from "@/components/EmergencyNote";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { LayerDiagram } from "@/components/LayerDiagram";
import { TreatmentCard } from "@/components/TreatmentCard";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { accent } from "@/components/accent";
import { Icon } from "@/components/icons/Icon";
import { Magnetic } from "@/components/Magnetic";
import { TLink } from "@/components/home/TLink";
import { ConfirmText } from "@/components/ConfirmChip";

const COST_TEXT =
  "The cost depends on the area, the number of sessions and your skin. You get a written estimate after the consultation, before anything starts.";

/** Splits h1 into masked lines: the plain part, then the serif accent. */
function H1Lines({ h1, accent }: { h1: string; accent: string }) {
  const ends = !!accent && h1.endsWith(accent);
  const prefix = ends ? h1.slice(0, h1.length - accent.length).trim() : h1;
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
          <span className="serif">{accent}</span>
        </span>
      </span>
    </h1>
  );
}

/** Splits a heading into text + trailing serif accent. */
function AccentedH2({
  text,
  tail,
  id,
}: {
  text: string;
  tail: string;
  id?: string;
}) {
  const ends = !!tail && text.endsWith(tail);
  const head = ends ? text.slice(0, text.length - tail.length) : text + " ";
  return (
    <h2 id={id}>
      {head}
      <span className="serif">{tail}</span>
    </h2>
  );
}

/** Body html minus the echoed answer paragraph and the howHeading h2. */
function howBody(html: string): string {
  return html
    .replace(/^\s*<p>[\s\S]*?<\/p>/, "")
    .replace(/<h2[^>]*>[\s\S]*?<\/h2>/, "");
}

const TOC = (areasLabel: string) => [
  ["how", "How it works"],
  ["fit", "Is it right for you"],
  ["areas", areasLabel],
  ["session", "Your session"],
  ["course", "The course"],
  ["after", "Aftercare"],
  ["risks", "Side effects"],
  ["cost", "Cost"],
  ["qs", "Questions"],
] as const;

export function TreatmentPage({ entry }: { entry: Entry<TreatmentData> }) {
  const t = entry.data;
  const also = ALSO_CALLED[t.slug];
  const [capB, capS] = SFIG_CAPTIONS[t.slug] ?? ["At Pristine", ""];
  const related = t.related.map((s) => getTreatment(s));
  const articles = (RELATED_ARTICLES[t.slug] ?? [])
    .map((s) => getArticle(s))
    .slice(0, 2);

  return (
    <InnerFx>
      {/* Hero */}
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 40 }}>
        <div className="wrap ph-grid">
          <div>
            <div data-hero>
              <Crumbs
                items={[
                  { label: "Treatments", href: "/treatments/" },
                  { label: t.groupName, href: `/treatments/${t.group}/` },
                  { label: t.name },
                ]}
              />
            </div>
            <H1Lines h1={t.h1} accent={t.h1Accent} />
            <p className="lede" data-hero>
              {t.lede}
            </p>
            <p className="answer-p" data-answer data-hero>
              <ConfirmText text={t.answer} />
            </p>
            {also ? (
              <p className="also" data-hero>
                Also called:{" "}
                {also.map((term, i) => (
                  <span key={i}>
                    {i > 0 ? ", " : ""}
                    {term.t}
                    {term.d ? (
                      <>
                        {" "}
                        <span className="hi">{term.d}</span>
                      </>
                    ) : null}
                  </span>
                ))}
              </p>
            ) : null}
            <div className="ph-actions" data-hero>
              <Magnetic>
                <TLink
                  href="/contact/#book"
                  event="book"
                  className="btn btn-plum"
                >
                  Book a consultation
                  <span className="ar">
                    <Icon name="ar" size={18} />
                  </span>
                </TLink>
              </Magnetic>
              <a className="btn btn-ghost" href="#how">
                How it works
              </a>
            </div>
          </div>
          <figure className="sfig">
            <Image
              src={t.image}
              alt={t.imageAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 40vw"
              priority
            />
            <figcaption>
              <b>{capB}</b>
              <span>{capS}</span>
            </figcaption>
          </figure>
        </div>
        <div className="wrap" style={{ marginTop: 70 }}>
          <Glance items={t.glance} stagger />
        </div>
      </section>

      {/* Body: sticky toc + prose sections */}
      <section className="sec" style={{ paddingTop: 60 }}>
        <div className="wrap svc">
          <nav className="toc" aria-label="On this page">
            <span className="bar" />
            <small>On this page</small>
            {TOC(t.areasHeading).map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
            <Magnetic>
              <TLink
                href="/contact/#book"
                event="book"
                className="btn btn-plum"
              >
                Book
                <span className="ar">
                  <Icon name="ar" size={18} />
                </span>
              </TLink>
            </Magnetic>
          </nav>

          <div className="prose">
            <section id="how" aria-labelledby="how-h">
              <Eyebrow>How it works</Eyebrow>
              <AccentedH2
                id="how-h"
                text={t.howHeading}
                tail={HOW_ACCENT[t.slug] ?? ""}
              />
              <div dangerouslySetInnerHTML={{ __html: howBody(entry.html) }} />
              <LayerDiagram layers={t.layers} note={t.layerNote} />
            </section>

            <section id="fit" aria-labelledby="fit-h">
              <h2 id="fit-h">{accent("Is it right *for you?*")}</h2>
              <div className="split2">
                <div className="yes">
                  <h3>
                    <i aria-hidden="true">✓</i>Usually suits
                  </h3>
                  <ul>
                    {t.fitYes.map((f, i) => (
                      <li key={i}>
                        <ConfirmText text={f} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="no">
                  <h3>
                    <i aria-hidden="true">!</i>Talk to us first if
                  </h3>
                  <ul>
                    {t.fitNo.map((f, i) => (
                      <li key={i}>
                        <ConfirmText text={f} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="areas" aria-labelledby="ar-h">
              <h2 id="ar-h">{accent(t.areasHeading)}</h2>
              <div className="areas" data-stagger>
                {t.areas.map((a, i) => (
                  <span key={i}>
                    <ConfirmText text={a} />
                  </span>
                ))}
              </div>
            </section>

            <section id="session" aria-labelledby="se-h">
              <h2 id="se-h">{accent("Your *session*")}</h2>
              <ol className="steps">
                {t.steps.map((s, i) => (
                  <li key={i}>
                    <div>
                      <b>
                        <ConfirmText text={s.title} />
                      </b>
                      <span>
                        <ConfirmText text={s.text} />
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="course" aria-labelledby="co-h">
              <h2 id="co-h">{accent("What a course *looks like*")}</h2>
              <p>
                <ConfirmText text={t.courseIntro} />
              </p>
              <ol className="ctrack">
                <span className="cl" aria-hidden="true" />
                {t.course.map((c, i) => (
                  <li key={i}>
                    <i aria-hidden="true" />
                    <small>{c.when}</small>
                    <b>
                      <ConfirmText text={c.what} />
                    </b>
                  </li>
                ))}
              </ol>
              <p className="note-s">
                A typical plan. Dr. Divya will confirm yours after the
                consultation.
              </p>
            </section>

            <section id="after" aria-labelledby="af-h">
              <h2 id="af-h">{accent("*After*care")}</h2>
              <div className="split2">
                <div className="yes">
                  <h3>
                    <i aria-hidden="true">✓</i>Do
                  </h3>
                  <ul>
                    {t.aftercare.do.map((f, i) => (
                      <li key={i}>
                        <ConfirmText text={f} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="no">
                  <h3>
                    <i aria-hidden="true">!</i>
                    <ConfirmText text={t.aftercare.avoidHeading} />
                  </h3>
                  <ul>
                    {t.aftercare.avoid.map((f, i) => (
                      <li key={i}>
                        <ConfirmText text={f} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="risks" aria-labelledby="ri-h">
              <h2 id="ri-h">{accent("Side effects, *honestly*")}</h2>
              <p>
                <ConfirmText text={t.risksIntro} />
              </p>
              <ul className="dots">
                {t.risks.map((r, i) => (
                  <li key={i}>
                    <strong>
                      <ConfirmText text={r.title} />
                    </strong>{" "}
                    <ConfirmText text={r.text} />
                  </li>
                ))}
              </ul>
              <EmergencyNote
                lead="If you notice severe pain, spreading redness, blistering or fever after a treatment, call the clinic."
              />
            </section>

            <section id="cost" aria-labelledby="cs-h">
              <h2 id="cs-h">{accent("What it *costs*")}</h2>
              <p>{COST_TEXT}</p>
            </section>

            <section id="qs" aria-labelledby="qs-h">
              <h2 id="qs-h">{accent("Common *questions*")}</h2>
              <Faq items={t.faqs} />
              <div style={{ marginTop: 34 }}>
                <ReviewerBox lastReviewed={t.lastReviewed} />
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="sec tint" aria-labelledby="rl-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>Often considered together</Eyebrow>
              <Heading level={2} id="rl-h" style={{ marginTop: 16 }}>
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
            {articles.map((a) => (
              <article className="tcard" key={a.data.slug}>
                <span className="grp">{a.data.category}</span>
                <h3>
                  <ConfirmText text={a.data.h1} />
                </h3>
                <p>
                  <ConfirmText text={a.data.excerpt} />
                </p>
                <div className="more">
                  <Link href={`/journal/${a.data.slug}/`}>
                    Read on the Journal
                  </Link>
                  <i aria-hidden="true">
                    <Icon name="ar" size={18} />
                  </i>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBlock
        heading={t.cta.heading}
        text={t.cta.text}
        waTitle={t.name}
      />
    </InnerFx>
  );
}

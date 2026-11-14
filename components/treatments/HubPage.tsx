import Link from "next/link";
import { getTreatments } from "@/lib/content";
import type { HubsData } from "@/lib/content/schema";
import { FIRST_VISIT } from "@/lib/content/extras";
import { Crumbs } from "@/components/Crumbs";
import { Faq } from "@/components/Faq";
import { ReviewerBox } from "@/components/ReviewerBox";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { TreatmentCard } from "@/components/TreatmentCard";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { Icon } from "@/components/icons/Icon";
import { Magnetic } from "@/components/Magnetic";
import { TLink } from "@/components/home/TLink";
import { accent } from "@/components/accent";
import { ConfirmText } from "@/components/ConfirmChip";

type Hub = HubsData["hubs"][number];

export function HubPage({ hub }: { hub: Hub }) {
  const group = getTreatments().filter((t) => t.data.group === hub.slug);
  const faqs = group.map((t) => t.data.faqs[0]).filter(Boolean).slice(0, 4);
  const lastReviewed = group
    .map((t) => t.data.lastReviewed)
    .sort()
    .at(-1) as string;

  return (
    <InnerFx>
      {/* Hero */}
      <section className="ph" aria-labelledby="h1">
        <div className="wrap">
          <div data-hero>
            <Crumbs
              items={[{ label: "Treatments", href: "/treatments/" }, { label: hub.name }]}
            />
          </div>
          <h1 className="ih1" id="h1" style={{ maxWidth: "12ch" }}>
            <span className="ln">
              <span>{accent(hub.h1)}</span>
            </span>
          </h1>
          <p className="lede" data-answer data-hero>
            <ConfirmText text={hub.answer} />
          </p>
          <div className="ph-actions" data-hero>
            <Magnetic>
              <TLink href="/contact/#book" event="book" className="btn btn-plum">
                Book a consultation
                <span className="ar">
                  <Icon name="ar" size={18} />
                </span>
              </TLink>
            </Magnetic>
            <a className="btn btn-ghost" href="#list">
              See the treatments
            </a>
          </div>
        </div>
      </section>

      {/* The group's treatments */}
      <section className="sec" id="list" aria-labelledby="list-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>{group.length} treatments</Eyebrow>
              <Heading level={2} id="list-h" style={{ marginTop: 16 }}>
                {"Choose a *treatment*"}
              </Heading>
            </div>
            <Link href="/treatments/" className="btn btn-ghost">
              All treatments
            </Link>
          </div>
          <div className="related" data-stagger>
            {group.map((t) => (
              <TreatmentCard key={t.data.slug} treatment={t.data} />
            ))}
          </div>
        </div>
      </section>

      {/* First visit */}
      <section className="sec tint" aria-labelledby="fv-h">
        <div className="wrap">
          <Eyebrow>Your first visit</Eyebrow>
          <Heading level={2} id="fv-h" style={{ marginTop: 16 }}>
            {"What the first visit *looks like*"}
          </Heading>
          <ol className="steps" style={{ marginTop: 46 }}>
            {FIRST_VISIT.map((s, i) => (
              <li key={i}>
                <div>
                  <b>{s.title}</b>
                  <span>{s.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Questions */}
      <section className="sec" aria-labelledby="qh-h">
        <div className="wrap prose">
          <Eyebrow>Questions</Eyebrow>
          <h2 id="qh-h" style={{ marginTop: 16 }}>
            {accent("Asked *often*")}
          </h2>
          <div style={{ marginTop: 34 }}>
            <Faq items={faqs} />
          </div>
          <div style={{ marginTop: 34 }}>
            <ReviewerBox lastReviewed={lastReviewed} />
          </div>
        </div>
      </section>

      <CtaBlock
        heading="Ready when *you are.*"
        text="One unhurried consultation, a clear explanation, and a plan you understand. Then you decide."
        waTitle={hub.name}
      />
    </InnerFx>
  );
}

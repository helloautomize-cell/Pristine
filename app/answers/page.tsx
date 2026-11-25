import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ANSWERS_DESCRIPTION, ANSWERS_TITLE, answersIndexGraph } from "@/lib/schema/answers";
import { JsonLd } from "@/components/JsonLd";
import { sortedAnswers } from "@/lib/answers";
import { catKey } from "@/lib/journal";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { JournalFx } from "@/components/journal/JournalFx";
import { AnswerCard } from "@/components/answers/AnswerCard";

export const metadata: Metadata = buildMetadata({
  path: "/answers/",
  title: ANSWERS_TITLE,
  description: ANSWERS_DESCRIPTION,
});

export default function AnswersPage() {
  const answers = sortedAnswers();
  const cats = [
    ...new Map(
      answers.map((a) => [catKey(a.data.category), a.data.category] as const),
    ).entries(),
  ];
  return (
    <InnerFx>
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: "Patient answers" }]} />
          </div>
          <div className="ph-grid">
            <h1 className="ih1" id="h1">
              <span className="ln">
                <span>Straight answers,</span>
              </span>
              <span className="ln">
                <span>
                  <span className="serif">from the doctor.</span>
                </span>
              </span>
            </h1>
            <p className="lede" data-answer data-hero style={{ margin: "0 0 10px" }}>
              Short, clear answers to the questions patients in Jaipur ask most
              about skin, hair and facial treatments, reviewed by Dr. Divya
              Sahai, MDS, FFAC. For information only; your own skin needs an
              examination.
            </p>
          </div>
        </div>
      </section>
      <JournalFx>
        <section className="sec" aria-label="Answers" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="filters" role="group" aria-label="Filter answers">
              <button type="button" aria-pressed="true" data-f="all">
                All
              </button>
              {cats.map(([key, label]) => (
                <button type="button" key={key} aria-pressed="false" data-f={key}>
                  {label}
                </button>
              ))}
            </div>
            <div className="jgrid" id="jgrid" data-stagger>
              {answers.map((a) => (
                <AnswerCard key={a.data.slug} answer={a} />
              ))}
            </div>
          </div>
        </section>
      </JournalFx>
      <CtaBlock
        heading="Have a question *we missed?*"
        text="Send it on WhatsApp. If many people ask, Dr. Divya will answer it here."
        waTitle="a patient question"
      />
      <JsonLd graph={answersIndexGraph()} />
    </InnerFx>
  );
}

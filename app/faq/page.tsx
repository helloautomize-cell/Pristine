import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { faqPageGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { Faq } from "@/components/Faq";
import { FaqFx } from "@/components/faq/FaqFx";
import { Icon } from "@/components/icons/Icon";
import { getFaq } from "@/lib/content";

export const metadata: Metadata = buildMetadata({
  path: "/faq/",
  title: "Questions About Visiting Pristine Poliklinic, Jaipur",
  description:
    "Answers about booking, consultations, safety, costs and treatments at Pristine Poliklinic, Tilak Nagar, Jaipur.",
});

export default function FaqPage() {
  const faq = getFaq();
  const total = faq.data.groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <FaqFx>
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 50 }}>
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: "Questions" }]} />
          </div>
          <h1 className="ih1" id="h1">
            <span className="ln">
              <span>Questions,</span>
            </span>
            <span className="ln">
              <span>
                <span className="serif">answered plainly.</span>
              </span>
            </span>
          </h1>
          <div className="search" data-hero>
            <Icon name="search" size={22} />
            <input
              id="q"
              type="search"
              placeholder="Search, for example “laser” or “pregnant”"
              aria-label="Search questions"
            />
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 20 }} aria-label="All questions">
        <div className="wrap faq-l">
          <div className="cats" role="group" aria-label="Question topics">
            <button aria-pressed="true" data-c="all">
              All <small>{total}</small>
            </button>
            {faq.data.groups.map((g, i) => (
              <button key={g.group} aria-pressed="false" data-c={`g${i}`}>
                {g.group} <small>{g.items.length}</small>
              </button>
            ))}
          </div>
          <div>
            <div id="groups">
              {faq.data.groups.map((g, i) => (
                <div className="qgroup" id={`g${i}`} key={g.group}>
                  <h2>{g.group}</h2>
                  <Faq items={g.items} markFirst={i === 0} />
                </div>
              ))}
            </div>
            <div className="nores" id="nores">
              Nothing matches that search. Try a shorter word, or ask us on
              WhatsApp.
            </div>
          </div>
        </div>
      </section>
      <CtaBlock
        heading="Still *unsure?*"
        text="Send your question on WhatsApp. For anything about your own skin or hair, a short consultation is the honest answer."
        waTitle="FAQ"
      />
      <JsonLd graph={faqPageGraph()} />
    </FaqFx>
  );
}

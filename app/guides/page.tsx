import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { GUIDES_DESCRIPTION, GUIDES_TITLE, guidesIndexGraph } from "@/lib/schema/guides";
import { GUIDE_CLUSTERS, clusterGuides } from "@/lib/content/guides";
import { JsonLd } from "@/components/JsonLd";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { GuideCard } from "@/components/guides/GuideCard";

export const metadata: Metadata = buildMetadata({
  path: "/guides/",
  title: GUIDES_TITLE,
  description: GUIDES_DESCRIPTION,
});

export default function GuidesPage() {
  return (
    <InnerFx>
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: "Patient guides" }]} />
          </div>
          <div className="ph-grid">
            <h1 className="ih1" id="h1">
              <span className="ln">
                <span>Patient guides,</span>
              </span>
              <span className="ln">
                <span>
                  <span className="serif">in depth.</span>
                </span>
              </span>
            </h1>
            <p className="lede" data-answer data-hero style={{ margin: "0 0 10px" }}>
              Complete guides to common skin and hair concerns in Jaipur, each
              with shorter guides that answer one question at a time. Reviewed
              by Dr. Divya Sahai, MDS, FFAC. For information only; your own skin
              needs an examination.
            </p>
          </div>
        </div>
      </section>

      {GUIDE_CLUSTERS.map((c, i) => {
        const items = clusterGuides(c.category);
        if (!items.length) return null;
        const id = `cluster-${i}`;
        return (
          <section
            key={c.category}
            className={i % 2 ? "sec tint" : "sec"}
            aria-labelledby={id}
            style={i === 0 ? { paddingTop: 0 } : undefined}
          >
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <Eyebrow>{c.eyebrow}</Eyebrow>
                  <Heading level={2} id={id} style={{ marginTop: 16 }}>
                    {c.heading}
                  </Heading>
                </div>
              </div>
              <div className="jgrid" data-stagger>
                {items.map((g) => (
                  <GuideCard key={g.data.slug} guide={g} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <CtaBlock
        heading="Have a question *we missed?*"
        text="Send it on WhatsApp. If many people ask, Dr. Divya will cover it in a guide."
        waTitle="a patient guide question"
      />
      <JsonLd graph={guidesIndexGraph()} />
    </InnerFx>
  );
}

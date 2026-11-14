import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { treatmentsIndexGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";
import { getHubs, getTreatments } from "@/lib/content";
import { CONCERN_ROWS } from "@/lib/content/extras";
import { Crumbs } from "@/components/Crumbs";
import { Eyebrow } from "@/components/Eyebrow";
import { TreatmentCard } from "@/components/TreatmentCard";
import { CtaBlock } from "@/components/CtaBlock";
import { InnerFx } from "@/components/InnerFx";
import { IndexFx } from "@/components/treatments/IndexFx";
import { Icon, TreatmentIcon, type TreatmentIconName } from "@/components/icons/Icon";
import { accent } from "@/components/accent";

export const metadata: Metadata = buildMetadata({
  path: "/treatments/",
  title: "Skin, Hair and Aesthetic Treatments in Jaipur",
  description:
    "All 17 treatments at Pristine Poliklinic, Jaipur, across skin care, injectables, laser and hair restoration, each planned after an examination.",
});

const GROUP_F: Record<string, string> = {
  "skin-care": "skin",
  injectables: "injectables",
  laser: "laser",
  "hair-restoration": "hair",
};

const EXPECT: { icon: TreatmentIconName; title: string; text: string }[] = [
  {
    icon: "eye",
    title: "An examination",
    text: "Dr. Divya looks at your skin or scalp closely and asks what has changed, what you use and what you have tried.",
  },
  {
    icon: "layers",
    title: "A written plan",
    text: "The options that make sense, how many sessions they usually take, and the cost, before anything starts.",
  },
  {
    icon: "spark",
    title: "Honest limits",
    text: "Most results build over weeks and none are certain. If a treatment will not help much, you will hear it.",
  },
];

export default function Page() {
  const treatments = getTreatments();
  const hubs = getHubs().data.hubs;
  const count = (g: string) =>
    treatments.filter((t) => t.data.group === g).length;

  return (
    <InnerFx>
      <IndexFx />
      <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: "Treatments" }]} />
          </div>
          <div className="ph-grid" style={{ alignItems: "end" }}>
            <h1 className="ih1" id="h1">
              <span className="ln">
                <span>Seventeen</span>
              </span>
              <span className="ln">
                <span>treatments.</span>
              </span>
              <span className="ln">
                <span>
                  <span className="serif">One examination first.</span>
                </span>
              </span>
            </h1>
            <p className="lede" data-answer data-hero style={{ margin: "0 0 10px" }}>
              Every treatment below starts with a consultation with Dr. Divya.
              She checks your skin or scalp, asks about your health and routine,
              and only then suggests what fits.
            </p>
          </div>
          <div
            className="filters"
            role="group"
            aria-label="Filter treatments"
            data-hero
          >
            <button aria-pressed="true" data-f="all">
              All <small>{treatments.length}</small>
            </button>
            {hubs.map((h) => (
              <button
                key={h.slug}
                aria-pressed="false"
                data-f={GROUP_F[h.slug]}
                id={h.slug}
              >
                {h.name} <small>{count(h.slug)}</small>
              </button>
            ))}
          </div>
          <div className="tgrid" id="tgrid" data-stagger>
            {treatments.map((t) => (
              <div
                key={t.data.slug}
                className="tcard-slot"
                data-g={GROUP_F[t.data.group]}
              >
                <TreatmentCard treatment={t.data} />
              </div>
            ))}
          </div>
          <p id="tcount" className="sr-only" aria-live="polite" />
          <div className="hub-links" data-hero>
            {hubs.map((h) => (
              <Link
                key={h.slug}
                href={`/treatments/${h.slug}/`}
                className="btn btn-ghost"
              >
                {h.name} guide
                <span className="ar">
                  <Icon name="ar" size={18} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec dark" style={{ marginTop: 80 }} aria-labelledby="co-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>Start from your concern</Eyebrow>
              <h2 className="h2" id="co-h" style={{ marginTop: 16 }}>
                {accent("Not sure of the *name?*")}
              </h2>
            </div>
            <p>
              Pick what you see in the mirror. The consultation decides the
              treatment; this only shows where people usually start.
            </p>
          </div>
          <div className="concerns" id="concerns">
            {CONCERN_ROWS.map((r) => (
              <div className="crow" data-img={r.img} key={r.slug}>
                <span className="n">{r.n}</span>
                <h3>{r.title}</h3>
                <p>
                  {r.text} <br />
                  <span className="often">Often: {r.often}</span>
                </p>
                <span className="ar2" aria-hidden="true">
                  <Icon name="ar" size={18} />
                </span>
                <Link
                  href={`/treatments/${r.slug}/`}
                  aria-label={`${r.title}: ${r.often}`}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="follow" id="follow" aria-hidden="true" />
      </section>

      <section className="sec" aria-labelledby="hw-h">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Eyebrow>Before any treatment</Eyebrow>
              <h2 className="h2" id="hw-h" style={{ marginTop: 16 }}>
                {accent("What you can *expect*")}
              </h2>
            </div>
          </div>
          <div className="related" data-stagger>
            {EXPECT.map((e) => (
              <div className="tcard" key={e.title}>
                <span className="ic">
                  <TreatmentIcon name={e.icon} size={30} />
                </span>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBlock
        heading="Ready when *you are.*"
        text="One unhurried consultation, a clear explanation, and a plan you understand. Then you decide."
        waTitle="treatments"
      />
      <JsonLd graph={treatmentsIndexGraph()} />
    </InnerFx>
  );
}

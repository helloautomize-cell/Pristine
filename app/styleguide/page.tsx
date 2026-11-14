import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { styleguideGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { env } from "@/lib/env";
import { contrastRatio } from "@/lib/contrast";
import { getFaq, getTreatments, validateAll } from "@/lib/content";
import { Button } from "@/components/Button";
import { BookButton } from "@/components/BookButton";
import { Eyebrow } from "@/components/Eyebrow";
import { Heading } from "@/components/Heading";
import { Lede } from "@/components/Lede";
import { Crumbs } from "@/components/Crumbs";
import { TreatmentCard } from "@/components/TreatmentCard";
import { Glance } from "@/components/Glance";
import { Faq } from "@/components/Faq";
import { ReviewerBox } from "@/components/ReviewerBox";
import { EmergencyNote } from "@/components/EmergencyNote";
import { ConfirmText } from "@/components/ConfirmChip";
import { MapFacade } from "@/components/MapFacade";
import { Section } from "@/components/Section";
import { Icon, TreatmentIcon, type TreatmentIconName, type UiIconName } from "@/components/icons/Icon";
import { MotionDemo } from "@/components/styleguide/MotionDemo";

export const metadata: Metadata = {
  ...buildMetadata({
    path: "/styleguide/",
    title: "Styleguide",
    description: "Pristine Poliklinic design system reference.",
  }),
  robots: { index: false, follow: false, nocache: true },
};

const SWATCHES: [string, string][] = [
  ["plum", "#5B2C83"],
  ["plum-deep", "#3A1E52"],
  ["plum-500", "#7650A0"],
  ["plum-100", "#EEE6F5"],
  ["plum-50", "#F8F4FB"],
  ["lav", "#8879B0"],
  ["lav-soft", "#C9BEE3"],
  ["lav-glow", "#B9A6E8"],
  ["blush", "#F4E1EC"],
  ["rose", "#E7B8C8"],
  ["ink", "#241B2C"],
  ["ink-2", "#5E5668"],
  ["line", "#E9E3EF"],
  ["night", "#170C20"],
  ["night-2", "#24122F"],
  ["ok", "#3FBF86"],
  ["red", "#B42318"],
];

const UI_ICONS: UiIconName[] = [
  "ar",
  "left",
  "cal",
  "ph",
  "wa",
  "pin",
  "clock",
  "plus",
  "menu",
  "x",
  "pause",
  "play",
  "mail",
  "search",
];

const TREATMENT_ICONS: TreatmentIconName[] = [
  "beam",
  "dots",
  "drop",
  "eye",
  "fill",
  "follicle",
  "grow",
  "ink",
  "layers",
  "leaf",
  "lift",
  "line",
  "patch",
  "pore",
  "spark",
  "tone",
  "wave",
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ padding: "64px 0", borderTop: "1px solid var(--line)" }}>
      <h2 style={{ font: "700 24px/1.2 var(--font-sans)", marginBottom: 28, letterSpacing: "-0.02em" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function Styleguide() {
  if (env.SITE_INDEXABLE) notFound();

  validateAll();
  const treatments = getTreatments().map((t) => t.data);
  const cardSet = [0, 9, 12, 15].map((i) => treatments[i]);
  const glance = treatments.find((t) => t.slug === "laser-hair-reduction")!.glance;
  const faqs = getFaq().data.groups[0].items.slice(0, 3);

  return (
    <div className="wrap" style={{ padding: "120px 0 120px" }}>
      <Crumbs items={[{ label: "Styleguide" }]} jsonld={false} />
      <Eyebrow>Foundation, phase 1</Eyebrow>
      <Heading level={1} variant="h1" style={{ margin: "18px 0 24px", fontSize: "clamp(40px,6vw,84px)" }}>
        Pristine *styleguide*
      </Heading>
      <Lede>
        Design tokens, type, buttons, icons and base components, with real content. This page is
        noindex and returns 404 when the site is indexable.
      </Lede>

      <Block title="Colour swatches (contrast vs white and ink)">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 14 }}>
          {SWATCHES.map(([name, hex]) => (
            <div key={name} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--line)" }}>
              <div style={{ background: hex, height: 74 }} />
              <div style={{ padding: "10px 12px", fontSize: 13 }}>
                <b>{name}</b> <code>{hex}</code>
                <div style={{ color: "var(--ink-2)", marginTop: 4 }}>
                  on white {contrastRatio(hex, "#FFFFFF").toFixed(2)}:1
                  <br />
                  on ink {contrastRatio(hex, "#241B2C").toFixed(2)}:1
                </div>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Type scale">
        <div style={{ display: "grid", gap: 22 }}>
          <Heading level={2} variant="hero">
            Inner hero *heading* 108px
          </Heading>
          <Heading level={2}>
            Section heading with *accent* 72px
          </Heading>
          <Heading level={3} variant="h3" className="" style={{ font: "600 24px/1.2 var(--font-sans)" }}>
            H3 card heading 24px
          </Heading>
          <Eyebrow>Eyebrow label 12.5px</Eyebrow>
          <Lede>
            Lede 19 to 21px. The quick brown fox jumps over the lazy dog, in Figtree regular with a
            calm 1.55 line height.
          </Lede>
          <p style={{ maxWidth: "68ch" }}>Body 17px / 1.65. The quick brown fox jumps over the lazy dog.</p>
          <p className="serif" style={{ fontSize: 28, color: "var(--plum)" }}>
            Instrument Serif italic accent, 400.
          </p>
          <p style={{ fontSize: 14, color: "var(--ink-2)" }}>Small 14px, never below 13px.</p>
        </div>
      </Block>

      <Block title="Buttons">
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <Button href="/styleguide/" variant="plum">
            Plum with arrow
          </Button>
          <BookButton />
          <Button href="/styleguide/" variant="ghost">
            Ghost
          </Button>
          <Button href="/styleguide/" variant="light">
            Light
          </Button>
          <span style={{ background: "var(--night)", padding: 16, borderRadius: 20, display: "inline-flex" }}>
            <Button href="/styleguide/" variant="line">
              Line on dark
            </Button>
          </span>
          <Button href="https://wa.me/919116522203" variant="plum" external>
            External
          </Button>
        </div>
      </Block>

      <Block title="UI icons">
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          {UI_ICONS.map((n) => (
            <span key={n} style={{ display: "grid", justifyItems: "center", gap: 6, fontSize: 12, color: "var(--ink-2)" }}>
              <Icon name={n} size={24} />
              {n}
            </span>
          ))}
        </div>
      </Block>

      <Block title="Treatment icons">
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          {TREATMENT_ICONS.map((n) => (
            <span key={n} style={{ display: "grid", justifyItems: "center", gap: 6, fontSize: 12, color: "var(--ink-2)" }}>
              <span style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--plum-50)", display: "grid", placeItems: "center", color: "var(--plum)" }}>
                <TreatmentIcon name={n} size={24} />
              </span>
              {n}
            </span>
          ))}
        </div>
      </Block>

      <Block title="TreatmentCard grid (4 real treatments)">
        <div className="tgrid" style={{ marginTop: 0 }}>
          {cardSet.map((t) => (
            <TreatmentCard key={t.slug} treatment={t} />
          ))}
        </div>
      </Block>

      <Block title="Glance (laser hair reduction)">
        <Glance items={glance} />
      </Block>

      <Block title="FAQ (3 real questions)">
        <Faq items={faqs} />
      </Block>

      <Block title="ReviewerBox, EmergencyNote, ConfirmChip">
        <ReviewerBox lastReviewed={treatments[0].lastReviewed} />
        <div style={{ marginTop: 20 }}>
          <EmergencyNote />
        </div>
        <p style={{ marginTop: 20 }}>
          A fact still to check renders like this: <ConfirmText text="Open all 7 days, 11 am to 5 pm [CONFIRM hours and holiday rule]" />
        </p>
      </Block>

      <Block title="MapFacade (iframe only after click)">
        <div style={{ maxWidth: 720 }}>
          <MapFacade image="/images/clinic/clinic-front.jpg" imageAlt="Pristine Poliklinic clinic front" />
        </div>
      </Block>

      <Block title="Motion (reveal, word light-up, marquee)">
        <MotionDemo />
      </Block>

      <Section tone="dark" eyebrow="Dark section" heading="Dark *section* check" intro="Sections support default, tint and dark tones with correct kicker and accent colours.">
        <p style={{ color: "rgba(255,255,255,.7)" }}>Content on --night.</p>
      </Section>
      <JsonLd graph={styleguideGraph()} />
    </div>
  );
}

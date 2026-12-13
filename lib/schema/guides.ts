import type { Graph } from "schema-dts";
import {
  ID_CLINIC,
  ID_DOCTOR,
  ID_WEBSITE,
  SITE,
  breadcrumbNode,
  buildGraph,
  clinicNode,
  faqNode,
  physicianNode,
  websiteNode,
} from "@/lib/schema";
import { getGuides, clusterGuides, type GuideData } from "@/lib/content/guides";

const url = (path: string) => `${SITE}${path}`;

export const GUIDES_TITLE = "Patient Guides by Dr. Divya Sahai, Jaipur";
export const GUIDES_DESCRIPTION =
  "In-depth patient guides on sun damage, sun protection and laser hair reduction, reviewed by Dr. Divya Sahai, Pristine Poliklinic, Tilak Nagar, Jaipur.";

export function guidesIndexGraph(): Graph {
  const items = getGuides();
  return buildGraph("/guides/", [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "CollectionPage",
      "@id": `${url("/guides/")}#webpage`,
      url: url("/guides/"),
      name: GUIDES_TITLE,
      description: GUIDES_DESCRIPTION,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      hasPart: items.map((g) => ({ "@id": `${url(`/guides/${g.data.slug}/`)}#webpage` })),
    },
    {
      "@type": "ItemList",
      "@id": `${url("/guides/")}#list`,
      itemListElement: items.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.data.h1,
        item: url(`/guides/${g.data.slug}/`),
      })),
    },
    breadcrumbNode("/guides/", [{ label: "Patient guides" }]),
  ]);
}

export function guideGraph(g: GuideData): Graph {
  const path = `/guides/${g.slug}/`;
  const cluster = clusterGuides(g.category);
  const parts =
    g.role === "pillar"
      ? cluster
          .filter((x) => x.data.slug !== g.slug)
          .map((x) => ({ "@id": `${url(`/guides/${x.data.slug}/`)}#webpage` }))
      : [];
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "MedicalWebPage",
      "@id": `${url(path)}#webpage`,
      url: url(path),
      name: g.title,
      headline: g.h1,
      description: g.description,
      inLanguage: "en-IN",
      isPartOf:
        g.role === "pillar"
          ? { "@id": ID_WEBSITE }
          : [{ "@id": ID_WEBSITE }, { "@id": `${url(`/guides/${g.pillar}/`)}#webpage` }],
      ...(parts.length ? { hasPart: parts } : {}),
      datePublished: g.datePublished,
      dateModified: g.dateModified,
      author: { "@id": ID_DOCTOR },
      reviewedBy: { "@id": ID_DOCTOR },
      lastReviewed: g.lastReviewed,
      publisher: { "@id": ID_CLINIC },
      medicalAudience: { "@type": "MedicalAudience", audienceType: "Patient" },
      articleSection: g.category,
      breadcrumb: { "@id": `${url(path)}#breadcrumb` },
      abstract: g.answer,
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["[data-answer]", "h1"],
      },
    },
    breadcrumbNode(path, [
      { label: "Patient guides", href: "/guides/" },
      { label: g.category },
    ]),
    faqNode(path, g.faqs),
  ]);
}

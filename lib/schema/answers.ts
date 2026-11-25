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
import { getAnswers } from "@/lib/content";
import type { AnswerData } from "@/lib/content/schema";

const url = (path: string) => `${SITE}${path}`;

export const ANSWERS_TITLE = "Patient Answers by Dr. Divya Sahai, Jaipur";
export const ANSWERS_DESCRIPTION =
  "Clear answers to common questions about skin, hair and facial treatments, reviewed by Dr. Divya Sahai, Pristine Poliklinic, Tilak Nagar, Jaipur.";

/** /answers/ index: CollectionPage + ItemList. */
export function answersIndexGraph(): Graph {
  const items = getAnswers();
  return buildGraph("/answers/", [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "CollectionPage",
      "@id": `${url("/answers/")}#webpage`,
      url: url("/answers/"),
      name: ANSWERS_TITLE,
      description: ANSWERS_DESCRIPTION,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      hasPart: items.map((a) => ({ "@id": `${url(`/answers/${a.data.slug}/`)}#webpage` })),
    },
    {
      "@type": "ItemList",
      "@id": `${url("/answers/")}#list`,
      itemListElement: items.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.data.h1,
        item: url(`/answers/${a.data.slug}/`),
      })),
    },
    breadcrumbNode("/answers/", [{ label: "Patient answers" }]),
  ]);
}

/** One answer page: MedicalWebPage whose main entity is the question, plus FAQPage. */
export function answerGraph(a: AnswerData): Graph {
  const path = `/answers/${a.slug}/`;
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "MedicalWebPage",
      "@id": `${url(path)}#webpage`,
      url: url(path),
      name: a.title,
      headline: a.h1,
      description: a.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      datePublished: a.datePublished,
      dateModified: a.dateModified,
      author: { "@id": ID_DOCTOR },
      reviewedBy: { "@id": ID_DOCTOR },
      lastReviewed: a.lastReviewed,
      publisher: { "@id": ID_CLINIC },
      medicalAudience: { "@type": "MedicalAudience", audienceType: "Patient" },
      articleSection: a.category,
      breadcrumb: { "@id": `${url(path)}#breadcrumb` },
      mainEntity: {
        "@type": "Question",
        name: a.h1,
        acceptedAnswer: {
          "@type": "Answer",
          text: a.answer,
          author: { "@id": ID_DOCTOR },
        },
      },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["[data-answer]", "h1"],
      },
    },
    breadcrumbNode(path, [
      { label: "Patient answers", href: "/answers/" },
      { label: a.category },
    ]),
    faqNode(path, a.faqs),
  ]);
}

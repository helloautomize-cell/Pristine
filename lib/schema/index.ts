import type {
  BreadcrumbList,
  CollectionPage,
  ContactPage,
  FAQPage,
  Graph,
  ItemList,
  MedicalClinic,
  MedicalProcedure,
  MedicalWebPage,
  Physician,
  Question,
  WebSite,
  WithContext,
  BlogPosting,
  ListItem,
} from "schema-dts";
import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";
import {
  getArticle,
  getArticles,
  getDoctor,
  getFaq,
  getHome,
  getTreatments,
} from "@/lib/content";
import type {
  ArticleData,
  FaqItem,
  HubsData,
  LegalData,
  TreatmentData,
} from "@/lib/content/schema";
import { ALSO_CALLED } from "@/lib/content/extras";

export const SITE = env.SITE_URL;
export const ID_WEBSITE = `${SITE}/#website`;
export const ID_CLINIC = `${SITE}/#clinic`;
export const ID_DOCTOR = `${SITE}/#dr-divya-sahai`;

const url = (path: string) => `${SITE}${path}`;

/* ---------- [CONFIRM] stripping ------------------------- */

type Dropped = { page: string; path: string; value: string };

declare global {
  var __confirmDropped: Dropped[] | undefined;
}
function droppedLog(): Dropped[] {
  globalThis.__confirmDropped ??= [];
  return globalThis.__confirmDropped;
}
export function confirmDropped(): Dropped[] {
  return globalThis.__confirmDropped ?? [];
}

const CONFIRM_MARK = /\[CONFIRM[^\]]*\]?/g;

/**
 * A value that is entirely a [CONFIRM marker is dropped.
 * A marker embedded in an otherwise confirmed sentence (e.g. a FAQ
 * answer, "Cash, UPI [CONFIRM cards]") has only the marker text removed,
 * matching what ConfirmText renders. Objects left holding nothing but
 * "@type" are dropped too, and every removal is logged so scripts can
 * write .confirm-report.json.
 */
function clean<T>(node: T, page: string, path = ""): T | undefined {
  if (typeof node === "string" && node.includes("[CONFIRM")) {
    const stripped = node
      .replace(CONFIRM_MARK, "")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([,.;!?])/g, "$1")
      .trim();
    if (!stripped) {
      droppedLog().push({ page, path, value: node });
      return undefined;
    }
    droppedLog().push({ page, path, value: node });
    return stripped as T;
  }
  if (Array.isArray(node)) {
    const out = node
      .map((v, i) => clean(v, page, `${path}[${i}]`))
      .filter((v) => v !== undefined);
    return out.length ? (out as T) : undefined;
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const c = clean(v, page, path ? `${path}.${k}` : k);
      if (c !== undefined) out[k] = c;
    }
    const keys = Object.keys(out);
    const t = out["@type"];
    const invalid =
      !keys.length ||
      (keys.length === 1 && keys[0] === "@type") ||
      (t === "Question" && !("acceptedAnswer" in out)) ||
      (t === "GeoCircle" && !("geoMidpoint" in out)) ||
      (t === "GeoCoordinates" &&
        !("latitude" in out && "longitude" in out));
    if (invalid) {
      if (keys.length) {
        droppedLog().push({ page, path, value: JSON.stringify(node) });
      }
      return undefined;
    }
    return out as T;
  }
  return node;
}

/** Builds a graph then strips every [CONFIRM]-tainted property. */
export function buildGraph(page: string, nodes: object[]): Graph {
  const graph = nodes
    .map((n) => clean(n, page))
    .filter((n): n is object => n !== undefined);
  return {
    "@context": "https://schema.org",
    "@graph": graph as Graph["@graph"],
  } as Graph;
}

/* ---------- Global entities --------------------------------------------- */

export function websiteNode(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": ID_WEBSITE,
    url: `${SITE}/`,
    name: siteConfig.name,
    inLanguage: "en-IN",
    publisher: { "@id": ID_CLINIC },
  } as WithContext<WebSite>;
}

const tel = `+91 ${siteConfig.phone.display}`;

/** Full MedicalClinic node (home + contact); a typed ref elsewhere. */
export function clinicNode(full = false): WithContext<MedicalClinic> | { "@id": string; "@type": string[] } {
  if (!full) {
    return { "@id": ID_CLINIC, "@type": ["MedicalClinic", "MedicalBusiness"] } as {
      "@id": string;
      "@type": string[];
    };
  }
  const treatments = getTreatments();
  return {
    "@context": "https://schema.org",
    "@type": ["MedicalClinic", "MedicalBusiness"],
    "@id": ID_CLINIC,
    name: siteConfig.name,
    url: `${SITE}/`,
    logo: url("/brand/pristine-logo-plum.svg"),
    image: [
      url("/images/clinic/clinic-front.jpg"),
      url("/images/doctor/dr-divya-sahai-desk-blazer-16x9.webp"),
    ],
    description: siteConfig.description,
    telephone: tel,
    email: siteConfig.email,
    priceRange: "[CONFIRM e.g. ₹₹]",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI [CONFIRM cards]",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302004",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.geo.latitude,
      longitude: siteConfig.geo.longitude,
    },
    hasMap: siteConfig.social.googleBusinessProfile,
    openingHoursSpecification: siteConfig.hours.blocks.map((b) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: b.opens,
      closes: b.closes,
    })),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: tel,
      contactType: "appointments",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    },
    medicalSpecialty: ["PlasticSurgery", "Dermatologic"],
    isAcceptingNewPatients: true,
    areaServed: [
      { "@type": "City", name: "Jaipur" },
      {
        "@type": "GeoCircle",
        geoMidpoint: {
          "@type": "GeoCoordinates",
          latitude: siteConfig.geo.latitude,
          longitude: siteConfig.geo.longitude,
        },
        geoRadius: "100000",
      },
    ],
    founder: { "@id": ID_DOCTOR },
    employee: { "@id": ID_DOCTOR },
    foundingDate: siteConfig.foundingYear,
    sameAs: [
      siteConfig.social.instagram,
      siteConfig.social.facebook,
      siteConfig.social.googleBusinessProfile,
    ],
    availableService: treatments.map((t) => ({
      "@type": "MedicalProcedure",
      name: t.data.name,
      url: url(`/treatments/${t.data.slug}/`),
    })),
  } as unknown as WithContext<MedicalClinic>;
}

/** Full Physician node (home + doctor page); a typed ref elsewhere. */
export function physicianNode(full = false): WithContext<Physician> | { "@id": string; "@type": string[] } {
  if (!full) {
    return { "@id": ID_DOCTOR, "@type": ["Physician", "Person"] } as {
      "@id": string;
      "@type": string[];
    };
  }
  const d = siteConfig.doctor;
  return {
    "@context": "https://schema.org",
    "@type": ["Physician", "Person"],
    "@id": ID_DOCTOR,
    name: d.name,
    honorificPrefix: d.honorific,
    honorificSuffix: d.credentials,
    jobTitle: d.title,
    url: url("/dr-divya-sahai/"),
    image: [
      {
        "@type": "ImageObject",
        url: url("/images/doctor/dr-divya-sahai-desk-blazer-1x1.webp"),
        width: 1211,
        height: 1211,
        caption:
          "Dr. Divya Sahai, cosmetic and maxillofacial surgeon, Pristine Poliklinic, Jaipur",
      },
      {
        "@type": "ImageObject",
        url: url("/images/doctor/dr-divya-sahai-desk-blazer.webp"),
        width: 969,
        height: 1211,
        caption: "Dr. Divya Sahai at her desk at Pristine Poliklinic",
      },
      {
        "@type": "ImageObject",
        url: url("/images/doctor/dr-divya-sahai-desk-blazer-16x9.webp"),
        width: 1235,
        height: 695,
        caption:
          "Dr. Divya Sahai at Pristine Poliklinic, Tilak Nagar, Jaipur",
      },
    ],
    worksFor: { "@id": ID_CLINIC },
    affiliation: { "@id": ID_CLINIC },
    knowsAbout: d.knowsAbout,
    knowsLanguage: ["en", "hi", "raj"],
    hasCredential: d.qualifications.map((q) => ({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: q.name.startsWith("MDS") ? "degree" : "certificate",
      name: q.name
        .replace("MDS (Master of Dental Surgery)", "Master of Dental Surgery (MDS)")
        .replace("FFAC (Fellowship in Facial Aesthetics and Cosmetology)", "Fellowship in Facial Aesthetics and Cosmetology (FFAC)"),
      recognizedBy: { "@type": "Organization", name: q.institution },
    })),
    identifier: {
      "@type": "PropertyValue",
      propertyID: d.registrationCouncil,
      value: d.registrationNumber,
    },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "GDC and Hospital, Jaipur" },
      { "@type": "Hospital", name: "Apollo Hospital, Hyderabad" },
    ],
    sameAs: ["https://linkedin.com/in/divya-sahai-58310a16a"],
  } as unknown as WithContext<Physician>;
}

/* ---------- Shared nodes ------------------------------------------------- */

export type CrumbItem = { label: string; href?: string };

export function breadcrumbNode(
  path: string,
  items: CrumbItem[],
): WithContext<BreadcrumbList> {
  const trail = [{ label: "Home", href: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url(path)}#breadcrumb`,
    itemListElement: trail.map(
      (c, i) =>
        ({
          "@type": "ListItem",
          position: i + 1,
          name: c.label,
          ...(c.href ? { item: url(c.href) } : { item: url(path) }),
        }) as WithContext<ListItem>,
    ),
  } as WithContext<BreadcrumbList>;
}

export function faqNode(path: string, faqs: FaqItem[]): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url(path)}#faq`,
    mainEntity: faqs.map(
      (f) =>
        ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        }) as WithContext<Question>,
    ),
  } as WithContext<FAQPage>;
}

function webpageNode(
  path: string,
  type: string,
  name: string,
  description: string,
  extra: Record<string, unknown> = {},
): object {
  return {
    "@type": type,
    "@id": `${url(path)}#webpage`,
    url: url(path),
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": ID_WEBSITE },
    ...extra,
  };
}

/* ---------- Page graphs --------------------------------------------------- */

export function homeGraph(): Graph {
  const h = getHome().data;
  const faqs = getFaq().data.groups[0].items.slice(0, 5);
  return buildGraph("/", [
    websiteNode(),
    clinicNode(true),
    physicianNode(true),
    webpageNode("/", "WebPage", h.title, h.description, {
      about: { "@id": ID_CLINIC },
    }),
    faqNode("/", faqs),
  ]);
}

export function doctorGraph(): Graph {
  const d = getDoctor().data;
  return buildGraph("/dr-divya-sahai/", [
    websiteNode(),
    clinicNode(),
    webpageNode("/dr-divya-sahai/", "ProfilePage", d.title, d.description, {
      mainEntity: { "@id": ID_DOCTOR },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["[data-answer]", "h1"],
      },
    }),
    physicianNode(true),
    breadcrumbNode("/dr-divya-sahai/", [{ label: "Dr. Divya Sahai" }]),
  ]);
}

/** Treatments index: CollectionPage + ItemList of the 17 treatments. */
export function treatmentsIndexGraph(): Graph {
  const items = getTreatments().map((t) => t.data);
  const title = "Skin, Hair and Aesthetic Treatments in Jaipur";
  const description =
    "All 17 treatments at Pristine Poliklinic, Jaipur, across skin care, injectables, laser and hair restoration, each planned after an examination.";
  return buildGraph("/treatments/", [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "CollectionPage",
      "@id": `${url("/treatments/")}#webpage`,
      url: url("/treatments/"),
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      hasPart: items.map((t) => ({ "@id": `${url(`/treatments/${t.slug}/`)}#webpage` })),
    } as unknown as WithContext<CollectionPage>,
    {
      "@type": "ItemList",
      "@id": `${url("/treatments/")}#list`,
      itemListElement: items.map(
        (t, i) =>
          ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            item: url(`/treatments/${t.slug}/`),
          }) as WithContext<ListItem>,
      ),
    } as unknown as WithContext<ItemList>,
    breadcrumbNode("/treatments/", [{ label: "Treatments" }]),
  ]);
}

const BODY_LOCATION: Record<string, string> = {
  "hydrating-medical-facial": "Face",
  "anti-aging-facial": "Face",
  "chemical-peels": "Face",
  "hifu-skin-tightening": "Face and neck",
  "skin-rejuvenation": "Face",
  "acne-scar-reduction": "Face",
  "pigmentation-melasma": "Face",
  "dark-circles-reduction": "Face",
  "large-pores-minimisation": "Face",
  "dermal-fillers": "Face",
  "non-surgical-facelift": "Face",
  "anti-wrinkle-injections": "Face",
  "laser-hair-reduction": "Face and body",
  "laser-pigmentation-reduction": "Face and body",
  "laser-tattoo-removal": "Skin",
  "prp-gfc-therapy": "Scalp",
  "advanced-hair-regrowth": "Scalp",
};

const sentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

export function treatmentGraph(t: TreatmentData): Graph {
  const path = `/treatments/${t.slug}/`;
  const procedure: WithContext<MedicalProcedure> = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "@id": `${url(path)}#procedure`,
    name: t.name,
    description: t.lede,
    procedureType: `https://schema.org/${t.schema.procedureType}`,
    howPerformed: t.steps.map((s) => `${s.title}: ${sentence(s.text)}`).join(" "),
    preparation: "An examination by Dr. Divya Sahai first.",
    followup: t.courseIntro,
    ...(BODY_LOCATION[t.slug] ? { bodyLocation: BODY_LOCATION[t.slug] } : {}),
    ...(ALSO_CALLED[t.slug]
      ? {
          alternateName: ALSO_CALLED[t.slug].map((x) =>
            x.d ? `${x.t} ${x.d}` : x.t,
          ),
        }
      : {}),
    provider: { "@id": ID_CLINIC },
  } as WithContext<MedicalProcedure>;
  const webpage: WithContext<MedicalWebPage> = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "@id": `${url(path)}#webpage`,
    url: url(path),
    name: t.title,
    description: t.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": ID_WEBSITE },
    about: { "@id": `${url(path)}#procedure` },
    mainEntity: { "@id": `${url(path)}#procedure` },
    reviewedBy: { "@id": ID_DOCTOR },
    lastReviewed: t.lastReviewed,
    medicalAudience: { "@type": "MedicalAudience", audienceType: "Patient" },
    primaryImageOfPage: { "@type": "ImageObject", url: url(t.image) },
    breadcrumb: { "@id": `${url(path)}#breadcrumb` },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-answer]", "h1"],
    },
  } as unknown as WithContext<MedicalWebPage>;
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    webpage,
    procedure,
    breadcrumbNode(path, [
      { label: "Treatments", href: "/treatments/" },
      { label: t.groupName, href: `/treatments/${t.group}/` },
      { label: t.name },
    ]),
    faqNode(path, t.faqs),
  ]);
}

export function hubGraph(hub: HubsData["hubs"][number]): Graph {
  const path = `/treatments/${hub.slug}/`;
  const group = {
    "skin-care": "Skin care",
    injectables: "Injectables",
    laser: "Laser",
    "hair-restoration": "Hair restoration",
  }[hub.slug];
  const items = getTreatments()
    .filter((t) => t.data.group === hub.slug)
    .map((t) => t.data);
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "CollectionPage",
      "@id": `${url(path)}#webpage`,
      url: url(path),
      name: hub.title,
      description: hub.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      hasPart: items.map((t) => ({ "@id": `${url(`/treatments/${t.slug}/`)}#webpage` })),
    } as unknown as WithContext<CollectionPage>,
    {
      "@type": "ItemList",
      "@id": `${url(path)}#list`,
      itemListElement: items.map(
        (t, i) =>
          ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            item: url(`/treatments/${t.slug}/`),
          }) as WithContext<ListItem>,
      ),
    } as unknown as WithContext<ItemList>,
    breadcrumbNode(path, [
      { label: "Treatments", href: "/treatments/" },
      { label: group ?? hub.name },
    ]),
  ]);
}

const FAQ_GROUPS = () => getFaq().data.groups;

export function contactGraph(): Graph {
  const title = "Book a Consultation | Pristine Poliklinic Jaipur";
  const description =
    "Book with Dr. Divya Sahai at Pristine Poliklinic, Tilak Nagar, Jaipur. Open Monday to Saturday, 11 am to 2 pm and 4 pm to 8 pm. Call or WhatsApp 91165 22203.";
  return buildGraph("/contact/", [
    websiteNode(),
    physicianNode(),
    {
      "@type": "ContactPage",
      "@id": `${url("/contact/")}#webpage`,
      url: url("/contact/"),
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      about: { "@id": ID_CLINIC },
    } as unknown as WithContext<ContactPage>,
    clinicNode(true),
    breadcrumbNode("/contact/", [{ label: "Your visit" }]),
  ]);
}

export function faqPageGraph(): Graph {
  const title = "Questions About Visiting Pristine Poliklinic, Jaipur";
  const description =
    "Answers about booking, consultations, safety, costs and treatments at Pristine Poliklinic, Tilak Nagar, Jaipur.";
  const faqs = FAQ_GROUPS().flatMap((g) => g.items);
  return buildGraph("/faq/", [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "FAQPage",
      "@id": `${url("/faq/")}#webpage`,
      url: url("/faq/"),
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      mainEntity: faqs.map(
        (f) =>
          ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          }) as WithContext<Question>,
      ),
    } as unknown as WithContext<FAQPage>,
    breadcrumbNode("/faq/", [{ label: "Questions" }]),
  ]);
}

export function journalGraph(): Graph {
  const title = "Skin and Hair Journal by Dr. Divya Sahai";
  const description =
    "Plain-language articles on skin, hair and aesthetic treatments, written and reviewed by Dr. Divya Sahai, Pristine Poliklinic, Jaipur.";
  const items = getArticles();
  return buildGraph("/journal/", [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    {
      "@type": "CollectionPage",
      "@id": `${url("/journal/")}#webpage`,
      url: url("/journal/"),
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": ID_WEBSITE },
      hasPart: items.map((a) => ({ "@id": `${url(`/journal/${a.data.slug}/`)}#article` })),
    } as unknown as WithContext<CollectionPage>,
    {
      "@type": "ItemList",
      "@id": `${url("/journal/")}#list`,
      itemListElement: items.map(
        (a, i) =>
          ({
            "@type": "ListItem",
            position: i + 1,
            name: a.data.h1,
            item: url(`/journal/${a.data.slug}/`),
          }) as WithContext<ListItem>,
      ),
    } as unknown as WithContext<ItemList>,
    breadcrumbNode("/journal/", [{ label: "Journal" }]),
  ]);
}

const ARTICLE_ABOUT: Record<string, { name: string; alternateName?: string[] }[]> = {
  "why-hair-falls-and-what-can-help": [
    { name: "Hair loss", alternateName: ["Hair fall", "Baal jhadna"] },
  ],
  "what-causes-pigmentation": [
    { name: "Melasma", alternateName: ["Jhaiyan", "झाइयां"] },
  ],
  "anti-wrinkle-injections-before-your-first-session": [
    { name: "Wrinkles", alternateName: ["Jhurriyan", "झुर्रियां"] },
  ],
  "laser-hair-reduction-packages-explained": [
    { name: "Unwanted hair", alternateName: ["Anchahe baal", "अनचाहे बाल"] },
  ],
  "ageing-well-practical-advice": [{ name: "Skin ageing" }],
  "medical-facials-questions-answered": [{ name: "Skin care" }],
  "how-to-choose-a-skin-clinic-in-jaipur": [{ name: "Skin care" }],
};

const wordCount = (html: string) =>
  html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

export function articleGraph(a: ArticleData): Graph {
  const path = `/journal/${a.slug}/`;
  const entry = getArticle(a.slug);
  const posting: WithContext<BlogPosting> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url(path)}#article`,
    mainEntityOfPage: url(path),
    headline: a.title,
    description: a.description,
    inLanguage: "en-IN",
    image: url(a.image),
    datePublished: a.datePublished,
    dateModified: a.dateModified,
    author: { "@id": ID_DOCTOR },
    reviewedBy: { "@id": ID_DOCTOR },
    publisher: { "@id": ID_CLINIC },
    isPartOf: { "@id": ID_WEBSITE },
    articleSection: a.category,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-answer]", "h1"],
    },
    wordCount: wordCount(entry.html),
    about: (ARTICLE_ABOUT[a.slug] ?? []).map((c) => ({
      "@type": "MedicalCondition",
      name: c.name,
      ...(c.alternateName ? { alternateName: c.alternateName } : {}),
    })),
  } as unknown as WithContext<BlogPosting>;
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    posting,
    breadcrumbNode(path, [
      { label: "Journal", href: "/journal/" },
      { label: a.category },
    ]),
    ...(a.faqs.length ? [faqNode(path, a.faqs)] : []),
  ]);
}

export function legalGraph(l: LegalData): Graph {
  const path = `/${l.slug}/`;
  return buildGraph(path, [
    websiteNode(),
    clinicNode(),
    physicianNode(),
    webpageNode(path, "WebPage", l.title, l.description, {
      breadcrumb: { "@id": `${url(path)}#breadcrumb` },
    }),
    breadcrumbNode(path, [{ label: l.h1 }]),
  ]);
}

export function thankYouGraph(): Graph {
  return buildGraph("/thank-you/", [
    websiteNode(),
    physicianNode(),
    webpageNode("/thank-you/", "WebPage", "Thank you", "Booking request received."),
  ]);
}


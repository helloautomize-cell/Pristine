# 05. Structured data (JSON-LD)

One `<script type="application/ld+json">` per page holding a single `@graph`. Entities are defined once and referenced everywhere by stable `@id`. Filled examples generated from the real content are in `docs/schema-examples/` (home, treatment page, article). Copy their shape exactly.

## Stable ids (never change after launch)

| `@id` | Entity | Defined on |
|---|---|---|
| `https://www.pristinepoliklinic.com/#website` | WebSite | every page (small) |
| `https://www.pristinepoliklinic.com/#clinic` | MedicalClinic + MedicalBusiness | every page (full on home and contact, reference elsewhere) |
| `https://www.pristinepoliklinic.com/#dr-divya-sahai` | Physician + Person | every page (full on home and doctor page, reference elsewhere) |
| `{url}#webpage` | WebPage / MedicalWebPage / CollectionPage / ContactPage / FAQPage / AboutPage | its page |
| `{url}#procedure` | MedicalProcedure | treatment page |
| `{url}#article` | BlogPosting | article page |
| `{url}#breadcrumb` | BreadcrumbList | every inner page |
| `{url}#faq` | FAQPage | pages with visible FAQs |

## Per page type

| Page | Graph contents |
|---|---|
| Home | WebSite, MedicalClinic (full), Physician (full), WebPage (`about` → #clinic) |
| Doctor | ProfilePage (`mainEntity` → #dr-divya-sahai), Physician (full: `hasCredential`, `knowsAbout`, `knowsLanguage`, `identifier` = registration, `alumniOf`, `worksFor`, `image`, `sameAs`), BreadcrumbList |
| Treatment | MedicalWebPage (`about` and `mainEntity` → #procedure, `reviewedBy` → #dr-divya-sahai, `lastReviewed`, `medicalAudience` Patient, `speakable`), MedicalProcedure (`procedureType`, `howPerformed` from steps, `preparation`, `followup`, `bodyLocation` where clear, `provider` → #clinic), BreadcrumbList (Home, Treatments, hub, page), FAQPage |
| Hub | CollectionPage (`hasPart` → each treatment's #webpage), ItemList of the treatments, BreadcrumbList, FAQPage if FAQs shown |
| Contact | ContactPage (`about` → #clinic), MedicalClinic full, BreadcrumbList |
| FAQ | FAQPage with every visible Q and A, BreadcrumbList |
| Journal list | CollectionPage + ItemList of BlogPosting references, BreadcrumbList |
| Article | BlogPosting (`author` and `reviewedBy` → #dr-divya-sahai, `publisher` → #clinic, `datePublished`, `dateModified`, `image`, `articleSection`, `wordCount`, `about` → MedicalCondition with Hindi alternate names where natural), BreadcrumbList, FAQPage if the article shows FAQs |
| Legal | WebPage, BreadcrumbList |

## Rules

1. **Only mark up what is visible on the page.** FAQPage only when the same questions and answers are on screen. No hidden FAQ schema.
2. **Never** `AggregateRating`, `Review` or `review` for the clinic or doctor. Never `offers` or prices.
3. `medicalSpecialty` on the clinic: `PlasticSurgery` and `Dermatologic` describe services, not the doctor's degree. On the Physician, do **not** claim `Dermatology`. Use `jobTitle: "Cosmetic and maxillofacial surgeon"` and `hasCredential`. [CONFIRM with Dr. Divya that PlasticSurgery is acceptable to her council; if not, drop `medicalSpecialty` and keep `knowsAbout`]
4. Dates in ISO 8601 (`2026-11-12`). Times in 24h (`11:00`).
5. Values with `[CONFIRM]` must not ship. The JSON-LD builder drops any property whose value contains `[CONFIRM` and logs it, and `launch-check` lists every dropped property.
6. No em or en dashes inside JSON-LD strings (build check).
7. `sameAs` lists only profiles the clinic controls: Instagram, Facebook, GBP place URL, and Practo/Justdial once claimed.
8. Build it in `lib/schema/` as typed functions (`clinicNode()`, `physicianNode()`, `treatmentGraph(t)`, `articleGraph(a)`, `breadcrumb(items)`), using `schema-dts` types. One `<JsonLd graph={...} />` component renders it in the server component.

## Validation

- Every page type passes the Schema.org validator (validator.schema.org) with zero errors.
- Google Rich Results Test: Breadcrumb and FAQ detected on treatment pages; Article detected on journal posts.
- A Playwright test parses the JSON-LD on every route and asserts: valid JSON, one `@graph`, the three global `@id`s present, no `[CONFIRM`, no em or en dash, no `AggregateRating`.

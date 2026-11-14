# 02. Sitemap, routes and content model

`trailingSlash: true`. Every route below ends in `/`. All copy comes from `resources/content/`.

## Routes

| Route | Source | Design reference | Index |
|---|---|---|---|
| `/` | `content/pages/home.md` + treatments + articles + faq | `index.html` | yes |
| `/dr-divya-sahai/` | `content/doctors/dr-divya-sahai.md` | `about.html` | yes |
| `/treatments/` | all treatments, grouped | `treatments.html` | yes |
| `/treatments/skin-care/` | `content/hubs.md` + group `skin-care` | `treatments.html#skin` | yes |
| `/treatments/injectables/` | hub + group `injectables` | `treatments.html#inj` | yes |
| `/treatments/laser/` | hub + group `laser` | `treatments.html#laser` | yes |
| `/treatments/hair-restoration/` | hub + group `hair-restoration` | `treatments.html#hair` | yes |
| `/treatments/[slug]/` (17) | `content/treatments/[slug].md` | `[slug].html` | yes |
| `/contact/` (form at `#book`) | site-config | `contact.html` | yes |
| `/faq/` | `content/faq.md` | `faq.html` | yes |
| `/journal/` | all articles, newest first | `blog.html` | yes |
| `/journal/[slug]/` (7) | `content/articles/[slug].md` | `article-*.html` | yes |
| `/privacy-policy/` `/terms-of-use/` `/medical-disclaimer/` `/editorial-policy/` `/patient-rights/` `/appointments-and-refunds/` `/accessibility/` | `content/legal/*.md` | `privacy.html` (template for all 7) | yes |
| `/thank-you/` | static | none (build on brand) | **noindex** |
| `/styleguide/` | components | none | **noindex**, removed or 404 in production |
| `404` | static, links to the 4 hubs, contact and journal | none | n/a |
| `/llms.txt`, `/llms-full.txt` | route handlers generated from content | `public-seo/` (reference output) | n/a |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | `public-seo/` | n/a |

Treatment slugs (group): hydrating-medical-facial, anti-aging-facial, chemical-peels, hifu-skin-tightening, skin-rejuvenation, acne-scar-reduction, pigmentation-melasma, dark-circles-reduction, large-pores-minimisation (skin-care); dermal-fillers, non-surgical-facelift, anti-wrinkle-injections (injectables); laser-hair-reduction, laser-pigmentation-reduction, laser-tattoo-removal (laser); prp-gfc-therapy, advanced-hair-regrowth (hair-restoration).

Article slugs: why-hair-falls-and-what-can-help, laser-hair-reduction-packages-explained, what-causes-pigmentation, ageing-well-practical-advice, medical-facials-questions-answered, anti-wrinkle-injections-before-your-first-session, how-to-choose-a-skin-clinic-in-jaipur.

## Navigation (`lib/nav.ts`)

Header: Treatments (mega menu: 4 group columns + doctor card), Dr. Divya, Journal, FAQ, Contact. Right: phone, BookButton.
Footer: as in docs/01 section 4.

## Content model (Zod, `lib/content/schema.ts`)

Frontmatter is YAML. Validate every file at build time and fail the build on any error. The shapes below match the files exactly.

```ts
const Faq = z.object({ q: z.string().min(8), a: z.string().min(20) });
const Treatment = z.object({
  type: z.literal('treatment'), slug: z.string(), name: z.string(),
  group: z.enum(['skin-care','injectables','laser','hair-restoration']), groupName: z.string(),
  title: z.string().max(60), description: z.string().max(155),
  h1: z.string(), h1Accent: z.string(), lede: z.string(),
  answer: z.string().min(150).max(600),           // answer-first block, rendered with data-answer
  image: z.string(), imageAlt: z.string().min(10), icon: z.string(),
  schema: z.object({ type: z.literal('MedicalProcedure'), procedureType: z.enum(['NoninvasiveProcedure','PercutaneousProcedure']) }),
  glance: z.array(z.object({ label: z.string(), value: z.string(), note: z.string() })).length(4),
  howHeading: z.string(), layers: z.array(z.number().int().min(0).max(3)), layerNote: z.string(),
  fitYes: z.array(z.string()).min(3), fitNo: z.array(z.string()).min(3),
  areasHeading: z.string(), areas: z.array(z.string()),
  steps: z.array(z.object({ title: z.string(), text: z.string() })).min(3),
  courseIntro: z.string(), course: z.array(z.object({ when: z.string(), what: z.string() })),
  aftercare: z.object({ do: z.array(z.string()), avoidHeading: z.string(), avoid: z.array(z.string()) }),
  risksIntro: z.string(), risks: z.array(z.object({ title: z.string(), text: z.string() })),
  faqs: z.array(Faq).min(4).max(8), related: z.array(z.string()).length(3),
  cta: z.object({ heading: z.string(), text: z.string() }),
  reviewer: z.literal('dr-divya-sahai'), lastReviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  oldUrl: z.string().startsWith('/'),
});
const Article = z.object({
  type: z.literal('article'), slug: z.string(), title: z.string().max(60), description: z.string().max(155),
  h1: z.string(), category: z.string(), excerpt: z.string(), inBrief: z.string().min(150),
  intro: z.string(), datePublished: z.string(), dateModified: z.string(), readingTime: z.string(),
  author: z.string(), reviewer: z.string(), lastReviewed: z.string(),
  image: z.string(), imageAlt: z.string(), faqs: z.array(Faq), cta: z.object({ heading: z.string(), text: z.string() }),
  oldUrl: z.string(),
});
const Legal = z.object({ type: z.literal('legal'), slug: z.string(), title: z.string(), description: z.string().max(155),
  h1: z.string(), lede: z.string(), lastUpdated: z.string(), status: z.string() });
```

Markdown conventions inside content:
- `*text*` inside a heading or CTA string = the Instrument Serif italic accent.
- `[CONFIRM ...]` = a fact still to confirm. Render with `ConfirmChip` (see docs/01).
- Body Markdown renders through remark/rehype with `rehype-slug` (ids on h2/h3) so the table of contents can link to them.

## Images (`resources/images/` to `public/images/`)

| Folder | Files | Use |
|---|---|---|
| `doctor/` | `dr-divya-sahai-standing-cutout.png` (hero LCP), `-coat`, `-head`, `-seated`, `-editorial` (cutouts PNG + framed JPG), `-consultation.jpg` | Hero, doctor page, reviewer avatar (`-head`), cards |
| `clinic/` | `clinic-front`, `clinic-street`, `storefront-sign`, `reception`, `waiting-area`, `building-street` | Inside Pristine, contact, map facade, doctor mosaic |
| `treatments/` | `tx-[slug].jpg` for 13 slugs + `injectable-prep`, `carbon-peel-laser`, `laser-hair-reduction-arm`, `hair-dermaroller`, `hair-microneedling-chair`, `hair-dermapen-standing` | Treatment heroes (the mapping is in each treatment's `image` field) |
| `journal/` | covers referenced by each article's `image` | Article covers and cards |
| `brand/` | logo and monogram SVGs (plum, charcoal, white) | Header, footer, favicon, OG |

`scripts/process-images.mjs` (sharp): never upscale; max 2400px long edge; JPEG q85 progressive, PNG with alpha for cutouts; strip EXIF and GPS; sRGB; write `public/images/alt-text.json` from the content files.

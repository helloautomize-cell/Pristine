# Phase 7 report — Technical SEO, schema, redirects, launch mode

## What was built

**Metadata (`lib/seo.ts`)**

- `buildMetadata(path, opts)` centralises every route's metadata: approved
  title/description from `docs/seo-meta.csv` (`SEO_META` map), brand suffix
  appended only when the combined title stays ≤60 chars and the title does
  not already contain it, self-canonical `alternates.canonical`,
  `robots` driven by `SITE_INDEXABLE` (prelaunch: `noindex, nofollow,
  nocache, noimageindex, nosnippet, max-image-preview:none` — always-on
  pages like thank-you/styleguide stay noindex in every mode), Open Graph
  + `twitter:card=summary_large_image`, `en_IN` locale, `Pristine Poliklinic`
  site name. `type: "article"` emits `publishedTime`/`modifiedTime`/
  `authors` for journal posts.
- Wired into all routes: home, 4 hub + 17 treatment pages, treatments
  index, doctor, contact, faq, journal index, 7 articles, 7 legal pages,
  thank-you, styleguide. QA asserts rendered `<title>`/description equal
  the CSV byte-for-byte on every route.

**JSON-LD (`lib/schema/index.ts`, `components/JsonLd.tsx`)**

- Typed builders on `schema-dts`; every page emits exactly one
  `<script type="application/ld+json">` containing one `@graph`.
- Global nodes on every graph: `MedicalClinic`/`MedicalBusiness`
  (`/#clinic`) and `Physician`/`Person` (`/#dr-divya-sahai`) as
  self-describing refs `{@id, @type}`; full nodes where the page owns the
  entity (home emits the complete clinic + physician; doctor page the
  complete physician).
- Home: `WebSite` + `WebPage` + `FAQPage` (5 visible FAQs) + clinic +
  physician.
- Treatment pages: `MedicalWebPage` + `MedicalProcedure` (`procedureType`,
  `howPerformed`, `preparation`, `followup`, `bodyLocation`, `alternateName`
  incl. Hindi, `provider` → clinic ref) + hub-aware `BreadcrumbList`
  (Home → Treatments → {hub} → {treatment}) + clinic/physician refs.
- Hub pages: `CollectionPage` + `ItemList` of member treatments.
- Article pages: `BlogPosting` (headline, author → physician, `reviewedBy`
  → physician, publisher → clinic, image, `inLanguage: en-IN`,
  `datePublished`/`dateModified` when real) + `MedicalCondition` `about`
  nodes where the article maps to one + breadcrumbs.
- FAQ: `FAQPage` (15 valid Q/A — one all-`[CONFIRM]` question drops);
  contact/journal/legal/thank-you/styleguide: `WebPage`/`ContactPage`/
  `CollectionPage` + breadcrumbs + global refs.
- `[CONFIRM]` handling: per-marker stripping so confirmed sentence text
  stays and only the marker goes (matches the visible chip render); props
  that empty out drop entirely; then validity drops — `Question` without
  `acceptedAnswer`, `GeoCircle` without `midpoint`, `GeoCoordinates`
  without both coordinates. No `aggregateRating`/`review` anywhere.
  `.confirm-report.json` logs all 55 withheld fields.
- `Crumbs` no longer emits its own inline JSON-LD (default `jsonld:
  false`) — the page `@graph` carries `BreadcrumbList`, so exactly one
  script per page. The old standalone FAQ script on the home page was
  removed for the same reason.

**robots.txt (`app/robots.txt/route.ts`)**

- Byte-exact `public-seo/robots-prelaunch.txt` while
  `SITE_INDEXABLE=false` **or** the request host is not the production
  host; byte-exact `public-seo/robots.txt` only for the real host in
  launch mode. Launch file allows search + AI crawlers, disallows
  `/api/` `/thank-you/` `/styleguide/`, references sitemap + llms.txt.

**Sitemap (`app/sitemap.ts`)**

- Empty while `SITE_INDEXABLE=false`. Launch build: exactly 41 URLs —
  home, doctor, contact, faq, journal index + 7 articles, treatments index
  + 4 hubs + 17 treatments, 7 legal pages. Excludes thank-you, styleguide,
  404. Absolute `SITE_URL` URLs, `lastModified` from content dates
  (article `dateModified`/`datePublished`, never build-time dates), image
  entries on pages with images.

**Redirects + path normalisation (`config/redirects.json`, `proxy.ts`)**

- 70 configured sources (72 supplied minus the two `/treatments`
  entries — see deviations), applied case-insensitively, literal **301**
  with query-string preservation, single hop to the final trailing-slash
  destination.
- Non-config paths normalise to lowercase + trailing slash in the same
  proxy pass (one hop), with a self-guard so live routes never
  self-redirect.
- File routes are exempt from slash normalisation: `robots.txt`,
  `sitemap.xml`, `opengraph-image*`, icons, `llms*.txt`, `_next`, `/api/`
  (a trailing-slash 301 would break POSTs).
- `X-Robots-Tag: noindex, nofollow` is added to every response while
  `SITE_INDEXABLE=false`, and in launch mode only for non-production
  hosts — production launch pages ship no `X-Robots-Tag`.

**Security headers (`next.config.ts`)**

- `poweredByHeader: false`, no production browser source maps; HSTS
  (63072000, includeSubDomains, preload), `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` (camera/mic/interest-cohort off, geolocation self),
  `X-Frame-Options: SAMEORIGIN`, CSP per docs/04 §7 allowing Google Maps,
  Cloudflare Turnstile, Vercel Analytics/Speed Insights, self + data:
  images, `unsafe-inline` styles.

**OG images (`lib/og.tsx` + 4 `opengraph-image.tsx` routes)**

- 1200×630 PNGs via Satori — plum gradient, white monogram path, Figtree
  700 title / 500 subline (local TTFs in `resources/fonts/`, works
  offline), doctor cutout on doctor + treatment cards. Routes: root
  (fallback), `/dr-divya-sahai/`, `/treatments/[slug]/`,
  `/journal/[slug]/`. Static pages pick up the root card automatically.

**GEO/AEO (`public/llms.txt`, `public/llms-full.txt`)**

- Copied from `public-seo/` — clinic facts, doctor, treatment list,
  booking routes, legal/medical limits, canonical internal URLs. Launch
  robots.txt explicitly allows GPTBot/ClaudeBot/PerplexityBot/etc.

**Audits**

- `scripts/link-graph.mjs` → `qa/link-graph.txt` — every treatment links
  to its hub, ≥2 related treatments, ≥1 journal article; hubs link to all
  members; articles link to treatments; all internal hrefs resolve;
  anchors are descriptive (no "click here").
- `scripts/confirm-report.mjs` → `.confirm-report.json` — 55 schema fields
  withheld pending confirmation (`priceRange`, `geo`, `hasMap`,
  `foundingDate`, unverified credentials/socials, 2 article
  `datePublished`, partial FAQ answers, 1 whole FAQ question, 1
  GeoCircle).
- `scripts/validate-schema.py` — fetches each key route's real HTML and
  posts it to `validator.schema.org` (speakable selectors + in-page refs
  resolve), writes `qa/schema-validator.json`.

## QA

`qa/phase7.mjs` — **1002/1002** against the prelaunch build on :3110.
Covers per route: 200, single h1, title+description == seo-meta.csv,
self-canonical, `noindex,nofollow` prelaunch, OG/Twitter tags, exactly one
`ld+json` script with one `@graph`, required node types per route kind,
global clinic+physician refs present, no `[CONFIRM]` in schema, no
reviews/ratings, breadcrumb list matches visible crumbs and resolves,
all 70 redirects → 301 + correct destination + one hop + case-insensitive,
live routes unaffected (incl. `/treatments/` 200), normalization 301s,
file routes unredirected, `X-Robots-Tag` present, robots.txt ==
prelaunch file, sitemap 200 + empty, OG PNGs 1200×630, security headers
incl. CSP directives.

`qa/phase7-launch.mjs` — **18/18** against a separate
`SITE_INDEXABLE=true` production build on :3111: launch robots served on
the production host (AI-crawler groups, sitemap + llms refs, `/api/`
`/thank-you/` `/styleguide/` disallowed), off-host requests still get
prelaunch robots + `X-Robots-Tag`, production home indexable with
`max-image-preview:large`, sitemap exactly 41 absolute URLs with valid
non-build-time `lastModified` + image entries + all 17 treatments,
thank-you still noindex, styleguide 404s.

External validator (`validator.schema.org`): the first full pass returned
**0 errors on 11/12 routes**; `/dr-divya-sahai/` had 2 errors (`worksFor`
/`affiliation` resolving to an untyped node) — fixed by making the global
refs self-describing `{@id, @type:[MedicalClinic, MedicalBusiness] /
[Physician, Person]}`. Verified post-fix that both properties now resolve
to a node typed `MedicalClinic`/`MedicalBusiness`, which are
`Organization` subtypes and satisfy the validator's range check. A full
external re-pass is pending: the service began returning HTTP 429/405
(IP rate-limit) mid-run; `scripts/validate-schema.py` retries
automatically and rewrites `qa/schema-validator.json` when it succeeds —
re-run `python scripts/validate-schema.py` any time to refresh. Earlier
captures: treatment pages 0 errors / 2 warnings (spec-mandated `provider`
on `MedicalProcedure`), all other routes 0 errors / 0–1 warnings. Rich
Results Test has no API — manual spot-check at
search.google.com/test/rich-results once deployed to a public URL.

## Deviations

- **Redirects live in `proxy.ts`, not `next.config.ts redirects()`** —
  Next `permanent: true` emits **308**, but docs/03's own test requires a
  literal **301**; config redirects also run before middleware and
  couldn't share the case-insensitive/normalisation logic. Same sources,
  same destinations, correct status.
- **Two supplied redirect entries dropped from `config/redirects.json`** —
  `public-seo/redirects.json` maps `/treatments` and `/treatments/` →
  `/treatments/skin-care/`, which would have redirected the live
  treatments index to its own child (index 301'd to a subpage). The
  supplied source files are untouched; only the applied config drops
  those two, plus a proxy self-guard. 70/72 entries applied.
- **`scripts/validate-schema.py` (Python) not `.mjs`** — the schema.org
  validator 405s Node `fetch` but accepts `urllib` POSTs; also retries
  through its aggressive 429 rate-limits.
- **`middleware.ts` absorbed into `proxy.ts`** — Next 16 rejects running
  both; `proxy.ts` is the Next 16 file convention. It now owns redirects,
  normalisation, and the `X-Robots-Tag` header.

## Evidence

- `qa/phase7-out.txt` — 1002/1002 PASS (prelaunch)
- `qa/phase7-launch-out.txt` — 18/18 PASS (launch build)
- `qa/schema-validator.json` — per-route validator objects/errors/warnings
- `qa/link-graph.txt` — internal-link audit
- `.confirm-report.json` — 55 withheld schema fields with reasons
- `qa/screens/phase-7/` — OG card screenshots (home, treatment, doctor,
  article)

## Notes

- `SITE_INDEXABLE=false` everywhere except the throwaway launch build;
  Vercel sets it true only for the production deployment at launch.
- Launch flip needs no code change: same build, env var on. The
  41-URL sitemap, indexable meta, and launch robots all key off it.
- `[CONFIRM]` markers still render as chips in visible content prelaunch
  (intended); they are stripped from schema/meta in every mode.
- App server on **3110** (prelaunch build); design refs on **3200**.

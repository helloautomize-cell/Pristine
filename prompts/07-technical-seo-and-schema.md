# Phase 7: Technical SEO, structured data, sitemap, robots, redirects, OG images

Before starting, confirm these paths exist and list them: `docs/03-redirects.md`, `docs/04-technical-seo.md`, `docs/05-schema-jsonld.md`, `docs/schema-examples/home.jsonld`, `docs/schema-examples/treatment-page.jsonld`, `docs/schema-examples/article.jsonld`, `docs/seo-meta.csv`, `docs/08-entity-facts.md`, `public-seo/redirects.json`, `public-seo/robots.launch.txt`, `public-seo/robots.prelaunch.txt`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-7-seo`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. Keep `SITE_INDEXABLE=false` on every environment in this phase; test the launch state locally only. No `AggregateRating` or `Review` schema, ever. No dashes in JSON-LD. Never claim a specialty she does not hold.

Read docs/04 and docs/05 fully before writing code. They are the spec; this prompt is the checklist.

## Build

1. **Metadata.** A `buildMetadata()` helper used by every route: title and description from content (they must equal `docs/seo-meta.csv`; write a test that compares them), absolute canonical with trailing slash from `SITE_URL`, `alternates.canonical`, `openGraph` (type, locale `en_IN`, site name, url, image), `twitter` summary_large_image, robots from the indexing switch with `max-image-preview:large, max-snippet:-1, max-video-preview:-1` when indexable. Brand suffix only if the result stays at 60 characters or less.
2. **robots.** `app/robots.ts`: when indexable and on the production host, output exactly `public-seo/robots.launch.txt` (keep the AI crawler groups; they are deliberate, see docs/06 section 5). Otherwise `robots.prelaunch.txt`.
3. **Sitemap.** `app/sitemap.ts` from content, true `lastModified` per page, image entries for treatment, doctor and home pages. Empty when not indexable. Exclude /thank-you/, /styleguide/, 404.
4. **Redirects.** Copy `public-seo/redirects.json` to `config/redirects.json` and return it from `redirects()` in next.config. Add the case-insensitive middleware rule from docs/03. Playwright test: every source gives exactly one 301 to its destination, which returns 200.
5. **JSON-LD.** `lib/schema/` with typed builders (`schema-dts`): `websiteNode`, `clinicNode(full)`, `physicianNode(full)`, `breadcrumb(items)`, `treatmentGraph(t)`, `hubGraph(h)`, `articleGraph(a)`, `faqNode(faqs, url)`, `contactGraph`, `profileGraph`, `collectionGraph`. Output must match the shape of the three examples in `docs/schema-examples/` (they were generated from the real content; the `_comment` entry shows where to list all 17 services). Drop any property whose value contains `[CONFIRM` and log it to `.confirm-report.json`. One `<JsonLd>` server component per page with one `@graph`.
6. **`alternateName` terms** from docs/06 section 3 on the matching MedicalProcedure nodes, and the visible "Also called" line (already built in Phase 4; confirm they match).
7. **OG images.** `opengraph-image.tsx` for: default (logo, "Skin, hair and face, thoughtfully.", plum), treatment pages (treatment name, group, doctor cutout), articles (title, "Dr. Divya Sahai"), doctor page. 1200x630, Figtree loaded from the font files, no text under 32px, no dashes.
8. **Headers.** The security headers and CSP from docs/04 section 7. Check the CSP does not block GA (after consent), Turnstile, Maps (after click) or Vercel Speed Insights.
9. **Breadcrumbs.** Visible crumbs and BreadcrumbList match on every inner page.
10. **Internal links audit.** Script `scripts/link-graph.mjs` that crawls the build and prints, per treatment page, inbound and outbound internal links. Every treatment needs at least 4 inbound links (hub, treatments index, related cards on other pages, mega menu, footer) and at least 1 link to a journal article.

## Acceptance

- Schema.org validator: zero errors on home, one hub, three treatments, the doctor page, contact, FAQ, journal list and two articles. Paste the summary.
- Google Rich Results Test (use the preview URL with a temporary `?` bypass only if needed; never make the preview indexable): Breadcrumb + FAQ on a treatment page, Article on a journal post.
- Playwright: JSON-LD checks from docs/05 on every route; metadata equals `docs/seo-meta.csv`; canonical on every route; redirects; robots and X-Robots-Tag in both states (launch state tested on a local production build with `SITE_INDEXABLE=true` and `SITE_URL` set).
- `scripts/link-graph.mjs` output attached.

## Report
- What was built, by part; deviations and why
- Validator and Rich Results output
- Tests run and results
- `.confirm-report.json` summary (which properties were dropped because of [CONFIRM])
- Remaining issues
STOP after this. Do not start Phase 8.

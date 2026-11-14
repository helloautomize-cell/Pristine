# 04. Technical SEO

Target: every indexable page is fast, crawlable without JavaScript, has one clear topic, one canonical URL, and complete structured data. This is a YMYL (health) site, so trust signals (named doctor, reviewer, dates, sources, contact) matter as much as keywords.

## 1. The indexing switch (build this first)

`SITE_INDEXABLE` env var, `false` by default.

| | `SITE_INDEXABLE=false` (all previews and pre-launch) | `true` (production, after go-live) |
|---|---|---|
| `robots.txt` | `public-seo/robots.prelaunch.txt` (Disallow: /) | `public-seo/robots.launch.txt` |
| Header | `X-Robots-Tag: noindex, nofollow` on every response | none |
| Meta | `<meta name="robots" content="noindex,nofollow">` | `index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1` |
| Sitemap | served but empty `<urlset/>` | full |
| IndexNow | off | on |

Also: any request whose host is not the production host (for example `*.vercel.app`) is always noindex, even if the flag is true.

## 2. URLs and canonicals

- `trailingSlash: true`. Lower-case, hyphenated, no dates in slugs.
- Self-referencing absolute canonical on every page, built from `SITE_URL` (`https://www.pristinepoliklinic.com`).
- One host: redirect apex to www (or the reverse) at the Vercel domain level, one hop. [CONFIRM which]
- No query-string variants indexed: canonical ignores `utm_*`.
- Pagination (journal, when it exceeds 12 posts): `/journal/page/2/` with self canonicals, no `noindex`.

## 3. Titles and descriptions

- All 41 indexable titles and descriptions are in `docs/seo-meta.csv` (lengths already checked: titles 60 characters or less, descriptions 155 or less). Use them exactly; they also live in each content file's frontmatter.
- Title template: the page title as given. Do not append " | Pristine Poliklinic" when it would exceed 60 characters; `generateMetadata` checks length and only appends the brand when it fits.
- Description: one sentence that answers "what, where, who". Never truncate mid-word.
- Never use: best, No. 1, leading, guaranteed, permanent, cure, painless, 100%.

## 4. Headings and on-page

- Exactly one H1 per page. H2s for sections, H3s inside. No skipped levels.
- The first 60 to 80 words under the H1 answer the main question of the page in plain text (the `answer` field). It must be real HTML text, not an image, and visible without JavaScript.
- Every treatment page links to its hub, its 3 related treatments and at least 1 journal article. Every article links to at least 2 treatments. Hubs link to all their treatments. This internal link graph is required.
- Anchor text describes the target ("laser hair reduction"), never "click here".
- Images: descriptive `alt` from content, `width` and `height` set, lazy below the fold, AVIF + WebP via `next/image` (`images.formats: ['image/avif','image/webp']`).

## 5. Open Graph and social

- `og:type` website (home), article (journal), website (others). `og:locale` `en_IN`. `og:site_name` Pristine Poliklinic.
- `app/[...]/opengraph-image.tsx` per route group: 1200x630, plum background, page H1 in Figtree, logo, doctor cutout on treatment and doctor pages. No text smaller than 32px.
- `twitter:card` summary_large_image.

## 6. Sitemap

- `app/sitemap.ts` generates from content: every indexable route, `lastModified` = the content's `lastReviewed` / `dateModified` / `lastUpdated` (not build time), no `priority` or `changefreq` (ignored by Google).
- Separate `sitemap-images` entries via the `images` field for treatment and doctor pages.
- Submit in Google Search Console and Bing Webmaster Tools at launch.

## 7. HTTP and security headers (next.config `headers()`)

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
X-Frame-Options: SAMEORIGIN
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://maps.gstatic.com https://*.googleapis.com https://*.google.com; frame-src https://www.google.com https://challenges.cloudflare.com; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://challenges.cloudflare.com https://va.vercel-scripts.com; connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://vitals.vercel-insights.com; style-src 'self' 'unsafe-inline'; font-src 'self'
```
`poweredByHeader: false`. No production source maps.

## 8. Local SEO

- NAP (name, address, phone) must be **character-for-character identical** on the site, Google Business Profile, Justdial, Practo, Facebook and Instagram. The exact strings are in `docs/08-entity-facts.md`.
- Contact page: full address, embedded map (on click), hours, phone, WhatsApp, "Get directions" link to the GBP place URL, and a line naming the localities served (Tilak Nagar, Raja Park, Jawahar Nagar, Malviya Nagar, C-Scheme, Bapu Nagar) as plain text. No per-locality doorway pages.
- GBP website link uses `?utm_source=google&utm_medium=organic&utm_campaign=gbp`. Primary category "Skin care clinic" [CONFIRM what GBP offers; alternatives "Cosmetic surgeon", "Hair removal service"].

## 9. Core Web Vitals

LCP under 2.5s (the hero cutout is the LCP: preload it, `fetchPriority="high"`, no fade-in), CLS under 0.1 (every image sized, fonts with `size-adjust` fallback via next/font), INP under 200ms (GSAP loaded after hydration, no long tasks on interaction).

## 10. Monitoring after launch

Search Console: coverage, Core Web Vitals, enhancements (Breadcrumbs, FAQ). Bing Webmaster: IndexNow status. Weekly check for 404s from old URLs for the first 8 weeks.

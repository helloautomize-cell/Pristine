# Phase 6 report — Journal + legal pages

## What was built

**Routes (15)**

- `app/journal/page.tsx` — matches `blog.html`: `.ph` hero (crumbs,
  masked-line H1 "Notes from / *the clinic.*", lede), dark `.feat` card for
  the newest dated post ("FEATURED · {category}"), `.filters` chips
  (All + categories derived from the grid posts), `.jgrid` of 6 `.post`
  cards — cover, category chip, h3 with stretched link (no nested anchors),
  excerpt, `author · date · reading time` meta — then the reference CTA
  ("Have a question *we missed?*"). Sort order: `datePublished` newest
  first; the two articles still carrying `datePublished: "[CONFIRM]"` sort
  last, matching the spec. Featured post is excluded from the grid, exactly
  as the reference markup does (feat sits outside `.jgrid`).
- `app/journal/[slug]/page.tsx` + `components/journal/ArticlePage.tsx` —
  matches `article-hair-fall.html`, all 15 required pieces:
  `.rprog` reading-progress bar (viewport-centre inside `.art .body`,
  ported from `site.js`), crumbs `Home / Journal / {category}`,
  masked-line H1 with the per-article serif accent split
  (`ARTICLE_H1_ACCENT`), `.by` chip (`dr-divya-sahai-head` avatar +
  "Dr. Divya Sahai, MDS, FFAC" + `Published {datePublished} · Updated
  {dateModified} · {readingTime} read`), parallax `.art-cover`
  (`yPercent -10 → 4` scrub, added to `InnerFx`), sticky `.toc`
  ("In this article", rehype-slug H2 ids, scroll-spy already in `InnerFx`),
  `.body` with the spec's added `.brief` "In brief" box (`--plum-50` bg,
  `data-answer`, `inBrief` frontmatter), pull quotes (`.pull`, one per
  article, per-slug sentence in `ARTICLE_PULL`), callouts
  (`**bold**` paragraph + following paragraph → `.callout` via
  `decorateArticleHtml`), optional FAQ block after the body
  (`.qa` details markup generated into the body HTML; all seven articles
  currently have `faqs: []`), the ReviewerBox with the exact required copy
  ("Written and reviewed by Dr. Divya Sahai. This article is general
  information and does not replace a consultation."), related treatments
  (2–3 `TreatmentCard`s from `ARTICLE_TREATMENTS`, picked from body links +
  category), "Keep *reading*" `.sec.tint` with 3 other `PostCard`s, and the
  article's own `cta` via `CtaBlock`.
- Seven legal routes (`app/{privacy-policy,terms-of-use,medical-disclaimer,
  editorial-policy,patient-rights,appointments-and-refunds,accessibility}/
  page.tsx`) all render `components/legal/LegalPage.tsx`, matching
  `privacy.html`: crumbs `Home / {h1}`, masked H1 with serif tail
  (`LEGAL_H1_ACCENT`), `.lede`, `.upd` "Last updated {long date}",
  `.art.legal` grid with sticky `.toc` ("On this page"), body, and the
  contact box (avatar + "Questions about this page?" + tel/mailto links).
  The "Draft" callout renders only in development when `status` begins
  with "Draft" (all seven statuses do), showing the page's own status text
  plus its `[CONFIRM]` marks.

**Supporting modules**

- `lib/journal.ts` — `sortedArticles` (dated desc, `[CONFIRM]` last),
  `fmtDate` (short/long `en-GB`), `tocFromHtml` (h2 id+text),
  `decorateArticleHtml` (pull + callout transforms), `catKey`.
- `lib/content/extras.ts` — `ARTICLE_H1_ACCENT`, `LEGAL_H1_ACCENT`,
  `ARTICLE_PULL`, `ARTICLE_TREATMENTS` (maps documented above).
- `components/journal/{ReadProgress,PostCard,JournalFx,ArticlePage}.tsx`,
  `components/legal/LegalPage.tsx`.
- `app/globals.css` — ported `.feat`, `.jgrid`, `.art-h`, `.art-cover`,
  `.art`, `.body` prose rules, `.brief`, `.pull`, `.callout`, `.rprog`,
  `.upd`, legal link styles, responsive breakpoints, and a global
  `@media print` block: header/footer/mobile bar/TOC/progress hidden,
  black body text, external link URLs shown after the link text.

## Deviations and why

- **Category chips derive from the grid, not all articles.** The featured
  post is excluded from `.jgrid` (reference behaviour), and "Facials" has
  only that featured article — a chip that filters to an empty grid is
  worse than no chip. Result: 6 grid categories + All = 7 chips.
- **No `/journal/page/2/` route.** The spec paginates at 12 posts; there
  are 7 articles, so page 2 does not exist yet. `sortedArticles` keeps the
  ordering stable for when it is needed.
- **TOC ids are text slugs** (`#is-some-hair-fall-normal`, `#who-we-are`)
  via rehype-slug, not the reference's `#a1`/`#s0` ids — every link still
  resolves to a real anchor, which is what the acceptance check verifies.
- **Byline reads "Published · Updated"** per spec item 5; the reference
  showed the same dates labelled "Reviewed". Kept the spec wording.
- **Related-treatments section is not in the reference markup** — added
  per spec item 13, reusing the treatment page's `.related` +
  `TreatmentCard` block.
- **Draft callout uses each page's `status`** as the heading (e.g. "Draft
  for legal review", "Draft") rather than the reference's fixed copy, so
  `Draft [CONFIRM physical access details]` keeps its marker visible.
- **Print link URLs apply to external links** (`href^="http"`) — internal
  site links stay clean; tel/mailto in the contact box remain readable
  text. Chrome print emulation verified.

## Bugs found and fixed during QA (264/280 → 280/280)

1. **Byline check failed on all 7 articles** — JSX text interpolation
   (`{name}, {credentials}`) emitted `<!-- -->` comment nodes between the
   strings, so the rendered HTML was `Dr. Divya Sahai<!-- -->, <!-- -->MDS,
   FFAC`. Fixed by rendering a single template string in
   `ArticlePage.tsx`.
2. **axe `label-content-name-mismatch` (2–3 nodes/page)** — `PostCard`
   set `aria-label={a.title}` while the link's visible text is `a.h1`;
   where title and h1 differ, the accessible name excluded the visible
   text. Removed the attribute — the h1 text is the link name.
3. **QA chip-count expectation** — the check counted categories across all
   articles (7); the correct expectation is grid categories (6) + All,
   matching the reference where the featured post is not filterable.

## Screenshots — `qa/screens/phase-6/` (27)

- `{journal,article-hair-fall,article-pigmentation,privacy}-{hero,full}-
  {1440,390}.png` (16) — app captures at desktop and mobile.
- `ref-{journal,article-hair-fall,article-pigmentation,privacy}-
  {1440,390}.png` (8) — design references beside them for comparison.
- `print-privacy.png` — print emulation, chrome hidden, black text.
- `rm-article-1440.png` (reduced motion), `jsoff-journal-1440.png`.

## Tests and results

`qa/phase6.mjs` (Playwright + axe-core + HTTP checks): **280/280 PASS**
(`qa/phase6-out.txt`).

- Raw HTML: all 15 routes 200 + one h1 + noindex + `.rprog` + toc links;
  journal feat card, 6 grid posts, sorted order; every article `.brief`/
  `data-answer`, `.pull`, reviewer box, byline, 3 keep-reading cards,
  `.related`; every legal page "Last updated", contact box, draft callout
  absent in production, every toc id existing in the body.
- **Every internal link inside article bodies resolves to 200**
  (all `/treatments/…` links checked per article).
- Browser: h1=1, no nested interactives, no horizontal overflow on all 15
  routes; every toc anchor resolves in the DOM; first toc link click
  scrolls its section into view; `.rprog` transform advances on scroll.
- Journal chips: "hair" → 1 visible post, "All" → 6, `aria-pressed` resets.
- Print: header/footer/mbar/toc/rprog `display:none`, body text black,
  content intact; screenshot captured.
- Reduced motion + JS-off: article and index fully rendered.
- axe: **zero violations on all 15 routes.**

Typecheck clean; `eslint` on all touched files: 0 errors, 0 warnings.
Production build: 49 pages, all 15 routes static.

## Remaining issues

- None blocking.
- `datePublished` is still `[CONFIRM]` on
  `anti-wrinkle-injections-before-your-first-session` and
  `how-to-choose-a-skin-clinic-in-jaipur` — they sort last by design;
  dates to be confirmed before launch.
- All seven legal statuses remain "Draft…"; the callout is dev-only, so
  production pages show only the body content (with `[CONFIRM]` marks,
  which stay visible until `SITE_INDEXABLE=true` by design).
- `faqs: []` on all seven articles — the FAQ block is implemented per the
  spec but has no live data yet.
- `oldUrl` fields on articles/legal are untouched — redirects belong to
  Phase 7 (technical SEO).
- `qa/server6.log` is a throwaway local server log.

## [CONFIRM] items touched

- `articles/*.md` — 2 `[CONFIRM]` `datePublished` values (above); markers
  render via `ConfirmText` in card meta and the byline.
- `legal/*.md` — inline `[CONFIRM]` marks inside bodies (entity name,
  retention period, grievance officer, analytics, physical access
  details, figures) render as chips pre-launch.

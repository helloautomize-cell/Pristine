# Phase 4 report — Treatment template (17 pages) + 4 hubs + index

## What was built

**Routes (22 total, all static SSG)**

- `app/treatments/[slug]/page.tsx` — one catch-all with `generateStaticParams`
  over `treatments/*.md` (17) + `hubs.md` (4), `dynamicParams = false`, hub
  checked first so `/treatments/skin-care|injectables|laser|hair-restoration/`
  render as hubs and everything else as a treatment. `generateMetadata` emits
  `title`, `description`, `alternates.canonical`, and `openGraph.images` from
  the treatment image.
- `app/treatments/page.tsx` — index matching `treatments.html`: masked-line
  H1 ("Seventeen treatments. *One examination first.*"), lede, 5 filter
  buttons (counts from content), 17-card `.tgrid` with `data-g` groups, live
  `#tcount` announcer, a hub-links row (required hub links), the dark
  "Not sure of the *name?*" concern section (8 `.crow` rows, `#follow`
  cursor photo), "What you can expect" 3 cards, CTA.

**Components**

- `components/treatments/TreatmentPage.tsx` — all 17 required sections in
  order: crumbs (Home/Treatments/group/name) with BreadcrumbList JSON-LD,
  hero (masked-line H1 + serif `h1Accent`, lede, `answer` with `data-answer`,
  "Also called" line with `.hi` Devanagari, Book + How-it-works actions,
  `.sfig` photo with per-slug caption), 4 `.glance` tiles, sticky `.toc` +
  booking button (chip row on mobile), `.prose` sections: how (h2 +
  markdown body + `LayerDiagram`), fit `.split2` yes/no, `.areas` chips,
  `.steps` numbered rail, `.ctrack` course rail with `.cl` progress line,
  aftercare `.split2`, risks `ul.dots` + `EmergencyNote` with the required
  lead sentence, cost (exact mandated copy), `Faq` details + `ReviewerBox`,
  related grid (3 treatment cards + 1-2 article cards), `CtaBlock`.
- `components/treatments/HubPage.tsx` — crumbs, H1 (`*…*` accent from
  hubs.md), `answer` lede with `data-answer`, actions, group treatment
  cards, first-visit `.steps` (home.md section 8), first FAQ of each
  group treatment (up to 4), `ReviewerBox` (latest group `lastReviewed`),
  `CtaBlock`.
- `components/treatments/IndexFx.tsx` — filter toggle (`.hide`, aria-pressed,
  live count) and the `.crow`/`.follow` cursor photo; fine pointer + motion
  gated.
- `components/LayerDiagram.tsx` — SVG depth diagram; `.ly` rects lit per
  `layers[]`, probe drawn to the deepest layer's tip Y.
- `components/CtaBlock.tsx` — night CTA reusing home copy
  ("Ready when *you are.*" / consultation line) + per-page heading/text on
  treatments.
- `components/InnerFx.tsx` — client motion port of the reference inner-page
  script: `.ih1 .ln` rise, `[data-hero]` stagger, `.sfig` wipe + zoom settle,
  `[data-stagger]`/`[data-rv]` reveals, `.lsvg` timeline (layers, probe draw,
  tip pop, ring pulse), `.ctrack` item stagger + scrubbed `.cl` rail
  (scaleX desktop / scaleY mobile), `.steps` x-slide, `.split2` rise, CTA
  reveal, and the TOC scroll-spy (works without GSAP). All GSAP through
  `loadGsap()` (gsap-client), which no-ops on reduced motion.
- `lib/content/extras.ts` — approved per-slug extras not in frontmatter:
  `SFIG_CAPTIONS`, `HOW_ACCENT`, `ALSO_CALLED` (Devanagari), `RELATED_ARTICLES`,
  `FIRST_VISIT` (home.md §8), `CONCERN_ROWS` (index concern list).
- `components/Glance.tsx` gained `stagger`; `components/EmergencyNote.tsx`
  gained `lead`.
- `app/globals.css` — ~680 lines of inner-page styles ported from
  `inner.css`: `.ph/.ph-grid/.ph-actions`, `.ih1 .ln`, `.also/.hi`, `.sfig`,
  `.svc/.toc` (+ mobile chips), `.prose` type, `.layers/.lsvg`, `.split2`
  yes/no, `.areas`, `.steps`, `.ctrack/.cl`, `.note-s`, `.related`,
  `.filters`, `.concerns/.crow/.follow`, `.tcard-slot`, `.hub-links`,
  `.inner-fx`, and the inner responsive blocks.

## Deviations and why

- Hub pages have no hero photo (hubs.md has no image field) — the `.ph`
  hero is single-column instead of `.ph-grid`; all other sections follow
  the shared inner conventions.
- Hub "answer" renders once as the styled lede carrying `data-answer`
  (hubs.md has one paragraph, not separate lede+answer fields).
- Filter `data-f`/`data-g` values use the reference short names
  (skin/injectables/laser/hair) mapped from the real group slugs.
- Hero actions follow the reference (Book + "How it works"); the WhatsApp
  CTA lives in `CtaBlock` and the floating shell, per design reference.
- Related journal cards reuse `.tcard` markup without the icon slot.

## Screenshots — `qa/screens/phase-4/`

- `{laser-hair-reduction,dermal-fillers,prp-gfc-therapy,laser}-{hero,full}-{1440,390}.png` (16)
- `index-full-1440.png`, `jsoff-lhr-1440.png`, `rm-lhr-1440.png`
- Reference captures for side-by-side: `ref-{laser-hair-reduction,index}-full-{1440,390}.png`

## Tests and results

`qa/phase4.mjs` (Playwright + axe-core + HTTP checks): **305/305 PASS**
(`qa/phase4-out.txt`).

- All 21 routes: exactly one H1; `[data-answer]` present, 41-65 words;
  FAQ `details.qa` count matches content (4-8/treatment; min(4, n)/hub);
  `.review` box present; related/hub card links all resolve 200; no nested
  interactives; no horizontal overflow at 1440 and again at 390 on every route.
- Treatments additionally: `.toc` present, 4 glance tiles, steps ≥3,
  `.ctrack` li count = course length, `.lsvg .ly.on` = `layers` count, and
  TOC scroll-spy resolves `#risks` when that section is centered.
- curl-equivalent: every step title, every risk title and every FAQ answer
  found in each treatment page's raw HTML (17/17).
- Index: 17 cards, 5 filters, laser filter shows 3 + live announcement,
  8 concern rows, 4 hub links.
- axe: zero violations on `laser-hair-reduction` and `laser`.
- Reduced motion: nothing invisible after full scroll. JS-off: answer,
  FAQs, steps, risks, reviewer all present.

**Lighthouse mobile, `/treatments/laser-hair-reduction/`** (`qa/lh-lhr-run{1,2,3}.json`):
Performance 0.89 / 0.96 / 0.96 → **median 96** (≥90 ✓); Accessibility
**100** all runs (✓). SEO 0.69 is the intentional prelaunch `noindex` +
`robots.txt` disallow; Phase 7 owns the indexing flip.

## relatedArticles map (`lib/content/extras.ts`)

- hydrating-medical-facial → medical-facials-questions-answered, ageing-well-practical-advice
- anti-aging-facial → ageing-well-practical-advice, medical-facials-questions-answered
- chemical-peels → what-causes-pigmentation, ageing-well-practical-advice
- hifu-skin-tightening → ageing-well-practical-advice
- skin-rejuvenation → ageing-well-practical-advice
- acne-scar-reduction → what-causes-pigmentation, medical-facials-questions-answered
- pigmentation-melasma → what-causes-pigmentation, medical-facials-questions-answered
- dark-circles-reduction → ageing-well-practical-advice
- large-pores-minimisation → medical-facials-questions-answered, ageing-well-practical-advice
- dermal-fillers → ageing-well-practical-advice
- non-surgical-facelift → ageing-well-practical-advice
- anti-wrinkle-injections → anti-wrinkle-injections-before-your-first-session, ageing-well-practical-advice
- laser-hair-reduction → laser-hair-reduction-packages-explained
- laser-pigmentation-reduction → what-causes-pigmentation
- laser-tattoo-removal → how-to-choose-a-skin-clinic-in-jaipur
- prp-gfc-therapy → why-hair-falls-and-what-can-help
- advanced-hair-regrowth → why-hair-falls-and-what-can-help

Built by scanning `resources/content/articles/*` bodies for treatment
mentions; up to 2 render per page.

## Remaining issues

- None blocking. Lighthouse run 1 cold-scored 0.89 (median still 96);
  Phase 9 owns performance budgets site-wide.
- `qa-server.log` / `refsrv-run.log` are throwaway local server logs.
- Hub hero has no image (content has none) — intentional, noted above.
- Stale `next start` on port 3100 predates Phase 4 routes (returns 404
  there); QA ran on 3110. Kill the 3100 listener when convenient.

# Phase 4: Treatment template (17 pages) and the 4 hubs

Before starting, confirm these paths exist and list them: `resources/content/treatments/` (17 files), `resources/content/hubs.md`, `resources/design-reference/laser-hair-reduction.html`, `resources/design-reference/hydrating-medical-facial.html`, `resources/design-reference/treatments.html`, `resources/design-reference/assets/inner.css`, `docs/02-sitemap-and-routes.md`, `docs/06-geo-aeo-ai-search.md`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-4-treatments`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. No arches, no card movement on hover, no leaves, reduced motion, no dashes, no banned words, noindex until launch.

## One template, 17 pages

`app/treatments/[slug]/page.tsx` with `generateStaticParams` from content. Every treatment page has the **same structure**; only content differs. Section order (match the reference pages exactly):

1. Crumbs: Home / Treatments / {groupName} / {name}.
2. Hero: H1 (`h1` with `h1Accent` in serif), lede, BookButton + WhatsApp, hero image (`image`, `imageAlt`) with the small caption card. **The `answer` paragraph directly under the lede, as visible text, with `data-answer`.**
3. "Also called" line where docs/06 section 3 lists terms for this slug (Devanagari in Noto Sans Devanagari).
4. At a glance: 4 Glance tiles.
5. Sticky table of contents (desktop) with a Book card; collapses to a horizontal chip row on mobile.
6. How it works: `howHeading`, body Markdown, LayerDiagram (`layers`, `layerNote`).
7. Who it suits / who should wait: two lists (`fitYes`, `fitNo`).
8. Areas or what it includes (`areasHeading`, `areas`) as chips.
9. What happens: `steps` with the progress rail.
10. Course of treatment: `courseIntro` + CourseTrack (`course`).
11. Aftercare: do / `avoidHeading` lists.
12. Side effects and risks: `risksIntro` + `risks` + EmergencyNote ("If you notice severe pain, spreading redness, blistering or fever after a treatment, call the clinic. Medical emergency? Call 108 or 112.").
13. Cost: "The cost depends on the area, the number of sessions and your skin. You get a written estimate after the consultation, before anything starts." No numbers.
14. FAQ: `faqs`, native details, all answers in HTML.
15. ReviewerBox: "Medically reviewed by Dr. Divya Sahai, MDS, FFAC · Last reviewed {lastReviewed, formatted 12 November 2026}".
16. Related: the 3 `related` treatments as TreatmentCards, plus 1 to 2 journal articles whose text mentions this treatment (pick by a `relatedArticles` map you build from content; report it).
17. CTA: `cta.heading`, `cta.text`.

`generateMetadata`: `title`, `description`, canonical `/treatments/{slug}/`, OG image from the treatment image.

## Hubs

`app/treatments/[group]/page.tsx` for the 4 groups (static params from `hubs.md`; make sure the route does not clash with `[slug]`: use `app/treatments/(hub)/...` or check against the known group list). Structure: crumbs, H1 + `answer` (data-answer), treatment cards for the group, first-visit steps (from home.md section 8), 4 FAQs taken from the group's treatments (first FAQ of each, up to 4), ReviewerBox, CTA.

`app/treatments/page.tsx`: all 17 grouped (match `resources/design-reference/treatments.html`, including the concern rows), with links to the 4 hubs.

## Motion

Reveals and rails as in the reference treatment pages (`services.py` output). TOC highlights the current section. All GSAP through the `useGsap` hook. Run the motion check from docs/10 on 3 different treatment pages.

## Acceptance

- All 17 pages and 4 hubs build statically. Screenshots at 390 and 1440 of `laser-hair-reduction`, `dermal-fillers`, `prp-gfc-therapy` and the `laser` hub beside the reference: `qa/screens/phase-4/`.
- Playwright on all 21 routes: one H1, `[data-answer]` present with at least 40 words, FAQ count matches content, ReviewerBox present, 3 related links resolve to 200, no nested interactives, no horizontal overflow at 390.
- `curl` of each treatment page contains every step, every risk and every FAQ answer.
- Lighthouse mobile median on `laser-hair-reduction`: Performance 90+, Accessibility 100.

## Report
- What was built, by part; deviations and why
- Screenshots: paths above
- Tests run and results; Lighthouse medians
- The relatedArticles map
- Remaining issues
STOP after this. Do not start Phase 5.

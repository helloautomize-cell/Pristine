# Phase 6: Journal and the 7 legal pages

Before starting, confirm these paths exist and list them: `resources/content/articles/` (7 files), `resources/content/legal/` (7 files), `resources/design-reference/blog.html`, `resources/design-reference/article-hair-fall.html`, `resources/design-reference/privacy.html`, `resources/images/journal/`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-6-journal-legal`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. No arches, no card movement on hover, no leaves, reduced motion, no dashes, no banned words, noindex until launch.

## 1. `/journal/`

Match `resources/design-reference/blog.html`: H1, category chips (from article `category`), a featured newest post, then the grid. Each card: cover, category, title, excerpt, "Dr. Divya Sahai · {date} · {readingTime} read", stretched link (no nested anchors). Newest first by `datePublished`; posts whose date is still `[CONFIRM]` go last. Pagination at 12 posts (`/journal/page/2/`).

## 2. `/journal/[slug]/`

Match `resources/design-reference/article-hair-fall.html`:
1. Reading progress bar.
2. Crumbs: Home / Journal / {category}.
3. H1, author chip (avatar `dr-divya-sahai-head`, "Dr. Divya Sahai, MDS, FFAC"), "Published {datePublished} · Updated {dateModified} · {readingTime} read".
4. Cover image.
5. **In brief** box (`inBrief`, `--plum-50` background, `data-answer`): the answer-first summary.
6. Sticky table of contents built from the H2s.
7. Body (68ch), with pull quotes and callouts styled as in the reference (`**Bold first line**` paragraph followed by text becomes a callout; see how the content renders and match the reference).
8. FAQ if `faqs` is not empty.
9. ReviewerBox: "Written and reviewed by Dr. Divya Sahai. This article is general information and does not replace a consultation."
10. Related treatments (2 to 3, picked from links in the body plus the category) and "Keep reading" (3 other posts).
11. CTA (`cta`).

## 3. Legal pages (7)

One template (`app/(legal)/[slug]/page.tsx` or 7 static routes) matching `resources/design-reference/privacy.html`: H1, lede, "Last updated {lastUpdated}", left table of contents (sticky on desktop), body, a contact box, print styles (`@media print`: hide header, footer, mobile bar and TOC; black text; show link URLs). While `status` contains "Draft", show the yellow "Draft for legal review" callout in development only.

Routes: `/privacy-policy/`, `/terms-of-use/`, `/medical-disclaimer/`, `/editorial-policy/`, `/patient-rights/`, `/appointments-and-refunds/`, `/accessibility/`. Footer links point here.

## Acceptance

- Screenshots at 390 and 1440 of `/journal/`, two articles and `/privacy-policy/` beside the reference: `qa/screens/phase-6/`.
- Playwright on all 15 routes: one H1, In brief present on articles, TOC links scroll to existing ids, ReviewerBox on articles, print stylesheet hides chrome (emulate print media and screenshot one legal page).
- Every internal link in article bodies resolves to 200 (no `.html` links left from the reference).

## Report
- What was built, by part; deviations and why
- Screenshots: paths above
- Tests run and results
- Remaining issues
STOP after this. Do not start Phase 7.

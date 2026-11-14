# Phase 3: Home page (with Hero A "Skyline")

Before starting, confirm these paths exist and list them: `resources/content/pages/home.md`, `resources/design-reference/index.html`, `resources/design-reference/hero-a.css`, `resources/design-reference/assets/site.css`, `resources/design-reference/assets/site.js`, `resources/images/doctor/dr-divya-sahai-standing-cutout.png`, `resources/images/clinic/`, `docs/01-design-system.md` (section 5 and 6), `docs/06-geo-aeo-ai-search.md` (section 2). If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-3-home`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. No arches, no card movement on hover, no gradient behind the hero, no leaves, reduced motion, no dashes, no banned words, noindex until launch. The doctor image is the LCP element: never hide it at first paint.

## Read first

`resources/content/pages/home.md` holds the order and every word. `resources/design-reference/index.html` is the visual target: open it at 1440x900 and 390x844 and scroll it slowly. Read the inline `<script>` at the bottom of that file: it contains every home animation (startHero timeline, slat pointer effect, statement word light-up, horizontal treatments scroll, doctor sticky story, journey rail, bento spotlight).

## Build `app/page.tsx` (server component) with these sections

1. **Hero A (Skyline)**, exactly per docs/01 section 5 and `hero-a.css`. Server-render everything. The live status pill computes open/closed in IST on the client (`Intl.DateTimeFormat` with `Asia/Kolkata`) and renders "Open daily, 11 am to 5 pm" on the server as the fallback. Columns rise on load, H1 lines slide up from masks, info fades up, bar slides up. Columns near the cursor rise (fine pointers only). Light parallax on scroll. Marquee is CSS only. The answer paragraph from `answer` is rendered as real text: place it as the statement in section 2 (as in the reference) and mark it `data-answer`.
2. **Statement** "The Pristine way": words light up on scroll (scrubbed). Without JS all words are fully visible.
3. **Why Pristine bento**: the 8 tiles from home.md in the reference grid (2 rows desktop, swipe carousel on mobile). Cursor spotlight on tiles is allowed (a radial highlight that follows the pointer); **no tilt, no lift**.
4. **Treatments, "Four ways we help"**: pinned horizontal scroll of 4 group panels on desktop (1024px and up), each with its treatments as links and a photo; Embla swipe carousel on mobile with progress bar. All treatment links in the initial HTML.
5. **Find care by concern**: one row of pills linking to treatments; horizontal scroll on mobile.
6. **Meet your doctor**: sticky three-chapter story with crossfading images (`dr-divya-sahai-coat`, `-consultation`, `injectable-prep` or as in the reference), facts table (registration and experience render as ConfirmChip until confirmed).
7. **Inside Pristine**: real clinic photos mosaic (rounded rectangles only).
8. **Your first visit**: six steps with the progress rail.
9. **Journal**: the 3 newest articles from content.
10. **Before you book**: first 5 FAQs (native details, all answers in HTML) beside the contact block (address, hours, phones, WhatsApp, EmergencyNote).
11. **Map**: MapFacade; the Google Maps iframe loads only on click and fires `map_load`.
12. **Closing CTA**: night background, BookButton, phone, WhatsApp.

## Performance rules for this page

- The hero cutout uses `next/image` with `priority`, explicit `sizes` (`(max-width: 860px) 80vw, 40vw`) and intrinsic 628x1319. Preload only this image.
- GSAP loads after hydration via dynamic import. The hero's first frame is the final layout (columns at full height, text visible) when JS is slow; the intro animation only runs if GSAP is ready within 1200ms of load, otherwise skip it.
- Below-the-fold images lazy. No layout shift from the live pill (reserve its width).

## Acceptance

- Side-by-side screenshots against the reference at 390x844, 768x1024, 1440x900, full page: `qa/screens/phase-3/`.
- At 390x844 the H1, the Book button and Dr. Divya's face are visible without scrolling.
- The motion check from docs/10 section 2 passes (no element stuck mid-animation after fast and slow scroll).
- Reduced motion and JS-off screenshots show all content.
- Lighthouse mobile median of 3 on the preview: Performance 90+, Accessibility 100, CLS under 0.1, first-load JS 230 KB gzipped or less. Report LCP element and time.
- `curl` of `/` contains the answer paragraph, every FAQ answer and every treatment link.

## Report
- What was built, by part; deviations and why
- Screenshots: paths above
- Tests run and results; Lighthouse medians
- Remaining issues
STOP after this. Do not start Phase 4.

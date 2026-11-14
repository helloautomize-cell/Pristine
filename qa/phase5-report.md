# Phase 5 report — Doctor profile, contact + booking form, FAQ, thank-you

## What was built

**Routes (4)**

- `app/dr-divya-sahai/page.tsx` — matches `about.html` section for section:
  waterfall hero (three independently drifting `.wf-col` photo columns,
  GSAP ticker with scroll-velocity boost, still under reduced motion and
  aria-hidden), crumbs, `LiveStatus`, masked-line H1 ("Dr. Divya / Sahai /
  *surgeon first.*"), `data-answer` lede (server-rendered), credential chips,
  book + story CTAs; `.dintro` word light-up with signature; `.dbento` facts
  bento (photo tiles, degrees, 17-treatment counter, quote tile, years,
  languages, registration, face-anatomy SVG) with spotlight + count-up;
  sticky `.dstory` image-wipe with 3 `.dsm` chapters driven by an
  IntersectionObserver (works without GSAP) + `01 / 03` counter; 3 stacking
  `.scard` habit cards; dark `.tl` credentials timeline; `.dq` promise list
  with drifting cutout; `.mosaic` "Where she practises" (rounded rects
  only, no arches); `CtaBlock` final CTA. No tilt interaction anywhere.
  She is described only as a cosmetic and maxillofacial surgeon / MDS, FFAC —
  never as dermatologist, skin specialist, trichologist or plastic surgeon.
- `app/contact/page.tsx` — matches `contact.html`: crumbs, masked H1
  ("Come and *see us.*"), live status + lede, info cards (address, phone,
  WhatsApp, email, hours), `MapFacade` ("Load Google Map" defers all
  Google requests until click) + "Get directions", localities line
  (`[CONFIRM]`-gated), `EmergencyNote`, hours table with today highlighted
  (`ContactFx`), booking form at `#book`.
- `app/faq/page.tsx` — matches `faq.html`: masked H1, search box (`#q`),
  5 category chips with counts (All + 4 groups), 4 `.qgroup`s, all 17 Q&A
  as native `<details class="qa">` in initial HTML, `#nores` empty state,
  contact block. `FaqFx` adds chip filtering (`.hide` only — answers stay
  in the DOM), search across question+answer text, `<mark>` highlighting on
  question matches, auto-open on answer-only matches, `aria-pressed` chips.
- `app/thank-you/page.tsx` — `robots: noindex,nofollow`, dynamic (cookie
  read) so it stays out of static output and the sitemap; mobile bar absent
  via existing `MobileBar` rule. Shows "Thank you, {first name}." from the
  10-minute `ty_name` cookie, the required confirmation line, submission
  time in IST (`ty_time` cookie), Call + WhatsApp buttons, `EmergencyNote`,
  and `LeadPing` firing `generate_lead {form_type: appointment}` only when
  `?type=appointment` (the analytics layer is itself consent-gated).

**Booking pipeline**

- `lib/booking.ts` — client-safe shared contract: `BookingValues`,
  `BookingState`, `CONSENT_TEXT`/`GUARDIAN_CONSENT_TEXT` (exact wording),
  `UNSURE`, `TIME_SLOTS` (morning 11–1, afternoon 1–3, late 3–5),
  `normaliseMobile` (spaces/punctuation, `+91`, `0` prefixes → `+91` +
  10 digits starting 6–9), `istToday`/`istNow`/`addDays`. No `node:fs`
  imports, so the client bundle stays clean.
- `lib/booking-server.ts` — server-only: `concernGroups()` builds the
  grouped `<optgroup>` list from the 17 treatment files ordered
  skin-care → injectables → laser → hair-restoration, `isValidConcern`,
  `readValues`, `validateBooking` (all field rules incl. minor ⇒ guardian
  name + guardian consent, date window today→+60d, concern whitelist).
- `app/contact/actions.ts` — Server Action: honeypot (`website`), 3-second
  min-fill via the client-stamped `ft` field (skipped only when `ft` is
  absent for JS-off), Turnstile `siteverify` when `TURNSTILE_SECRET_KEY` is
  configured, validation → `{status:"error"}` with echoed values, Resend
  send → redirect `/thank-you/?type=appointment` after setting `ty_name` +
  `ty_time` cookies (10 min, httpOnly). Delivery failures return
  `{status:"failed"}` → summary + Call/WhatsApp fallback. No database.
- `components/contact/BookingForm.tsx` — `useActionState` form (works
  JS-off), error summary with focused `role="alert"` + anchor links to each
  field, inline `f-err` + `aria-invalid`/`aria-describedby`, grouped concern
  `<select>` (17 treatments + "Not sure…" + disabled placeholder), time
  radios, under-18 checkbox + guardian fieldset, unticked consent checkbox
  with exact text + `/privacy-policy/` link, honeypot, hidden `ft`,
  Turnstile `next/script` mount only when `TURNSTILE_SITE_KEY` exists.
- `lib/env.ts` — added `BOOKING_FROM_EMAIL` (optional) alongside the
  existing `RESEND_API_KEY`, `BOOKING_TO_EMAIL`, `TURNSTILE_*`.

**Email** — subject `Booking request: {name}, {concern}` to
`BOOKING_TO_EMAIL`; field table (name, mobile with `tel:` + `wa.me` links,
age, concern, date, time, city, guardian when minor), source page, IST
timestamp, and the exact consent text + the time consent was given. No
acknowledgement email to the patient. When Resend env vars are absent the
action logs the request server-side and still completes the flow, so the
form is fully testable before delivery is configured.

**Styles** — ~1,260 lines in `app/globals.css`: `.dh` hero + `.wf-*`
waterfall, `.dintro` light-up (dimmed colour now gated behind `.armed`,
matching the home `.wlight` convention so axe/no-JS see full contrast),
`.dbento/.db`, `.dstory/.dsm/.dch`, `.scard`, `.tl`, `.dq`, `.mosaic`,
contact `.ccards/.cmap/.hours`, `.form/.field/.f-sum/.f-err/.days/.guard/
.hp/.tsl/.two`, `.ty`, `.qgroup/.qa/.cats/.search/#nores/.qa-hl mark`.

## Deviations and why

- The hero waterfall uses the clinic's real processed photos
  (`resources/images/doctor`, `clinic`, `treatments`) in place of the
  reference's `img/*.webp` set — same 3-column, 8-figure structure.
- `[data-hero]` entrance on the doctor page is owned by `InnerFx` (it wraps
  the page for the shared `.cta` reveal); `DoctorFx` originally duplicated
  it, which froze text mid-tween — see "Bugs found and fixed" below.
- Thank-you renders dynamically (`ƒ`) because it reads cookies; it is
  `noindex` and excluded from the sitemap by omission (there is no
  `sitemap.ts` yet — Phase 7 owns it).
- `[CONFIRM]` markers are rendered through the existing `ConfirmText`
  chips, consistent with every other page; nothing was invented to fill
  them.
- FAQ search scopes to the active category, matching the reference script
  exactly (`cat === "all" || g.id === cat`) && term).

## Bugs found and fixed during QA (96/101 → 101/101)

1. **Selects lost values after an error re-render** — React does not
   re-apply `defaultValue` to an uncontrolled `<select>` after the implicit
   form reset, so a second submit arrived with `concern=""`. Fixed by
   keying both selects on the echoed value so they remount with the right
   `defaultSelected`. (`components/contact/BookingForm.tsx`)
2. **`[data-hero]` froze at ~5% opacity on the doctor page** — `InnerFx`
   and `DoctorFx` both ran `gsap.from("[data-hero]")`; the second
   `immediateRender` captured the first tween's mid-flight opacity as its
   end value and won each tick, leaving hero text near-invisible and
   failing axe contrast 34×. Removed the duplicate tween from `DoctorFx`;
   `InnerFx` owns the generic entrance. (`components/doctor/DoctorFx.tsx`)
3. **Intro words at 1.49:1** — `.dintro-t .w` baked the unlit colour
   (#D9D0E4) into CSS permanently. Re-structured to the `.wlight`
   convention: dim colour only under `.armed`, toggled by the ScrollTrigger
   while active; no-JS/reduced-motion/failed-load all get full colour.
   (`app/globals.css`, `DoctorFx`)
4. **axe ran mid-entrance** — QA now scrolls the page (pumps headless
   BeginFrames so tweens finish) and waits for `[data-hero]` opacity ≥0.99
   before running axe, same approach as `phase3.mjs`. (`qa/phase5.mjs`)
5. **Two QA-script bugs** — `<option>` count scoped to `#bf-concern`
   (19 = placeholder + unsure + 17; was counting the 2 age-unit options
   too), and the FAQ search test now resets the chip to "All" before
   searching for "laser" (search is intentionally scoped to the active
   category, matching the reference). (`qa/phase5.mjs`)

## Screenshots — `qa/screens/phase-5/`

- `{dr-divya-sahai,contact,faq,thank-you}-{hero,full}-{1440,390}.png` (16)
- `ref-{doctor,contact,faq}-{1440,390}.png` — reference captures beside them
- `rm-doctor-1440.png` (reduced motion), `jsoff-{doctor,thank-you}-1440.png`

## Tests and results

`qa/phase5.mjs` (Playwright + axe-core + HTTP checks): **101/101 PASS**
(`qa/phase5-out.txt`).

- Raw HTML: answer `data-answer` text, all timeline/habit/promise content,
  contact details + emergency line + honeypot + exact consent strings +
  "Load Google Map", 19 concern options, consent unticked by default,
  all 4 FAQ groups + 17 answers present server-side, thank-you noindex +
  no mobile bar.
- Per-route: exactly one H1 each, no nested interactives, no horizontal
  overflow at 1440 and 390; doctor 3 waterfall cols / 3 story images /
  4 timeline items / 3 habit cards / 4 mosaic figures; FAQ 4 groups /
  17 details / 5 chips.
- FAQ client: safety chip → 3 visible + other groups hidden; "laser"
  search → 4 matches + `<mark>`; no-results state toggles.
- Form: empty submit → focused error summary + 7 inline errors; values
  preserved on error; `5116522203` rejected, `091165 22203` and
  `+91 9116522203` normalised and accepted; thank-you shows first name +
  IST time; under-18 ⇒ guardian errors, then passes with guardian name +
  consent; honeypot rejected; sub-3s submit rejected; fail-server →
  failure summary + preserved data + Call/WhatsApp; JS-off submit reaches
  thank-you (progressive enhancement).
- Motion: waterfall ticker advances, nothing stuck after scroll; reduced
  motion → words lit, waterfall still, nothing invisible; JS-off → all
  content visible.
- axe: **zero violations on all four pages.**

Typecheck clean; `eslint .` 0 errors (warnings only: intentional `<img>`
in the GSAP-driven waterfall/mosaic, and a pre-existing phase4 unused
var). Production build: 49 pages, `/thank-you` correctly `ƒ`.

## Resend DNS records the clinic must add

Sending must come from the clinic's own domain — never the Gmail address.
In Resend: add domain `pristinepoliklinic.com`, then publish at the DNS
provider (e.g. Cloudflare/GoDaddy):

- **SPF** — `TXT` on the sending subdomain/domain Resend shows
  (typically `send.pristinepoliklinic.com` → `v=spf1 include:amazonses.com ~all`;
  copy the exact value from the Resend dashboard).
- **DKIM** — 3× `CNAME` records Resend generates
  (`<sel>._domainkey` → `<sel>.dkim.amazonses.com`); required for signing.
- **DMARC** — `TXT _dmarc.pristinepoliklinic.com` →
  `v=DMARC1; p=none` to start (monitor), tighten to `quarantine`/`reject`
  later. Required by Gmail/Yahoo bulk-sender rules.
- **Never MX** — do not add MX records for the sending domain; inbound
  mail stays on the existing Gmail setup. MX is only needed for receiving,
  which Resend is not used for.

Until the domain verifies, `BOOKING_FROM_EMAIL` can temporarily use
Resend's shared `onboarding@resend.dev` sender for testing only.

## Remaining issues

- None blocking.
- Resend not yet wired: needs `RESEND_API_KEY`, `BOOKING_TO_EMAIL`,
  `BOOKING_FROM_EMAIL` + the DNS records above. Dry-run path (server log)
  is in place until then.
- Turnstile code path is live but inert until `TURNSTILE_SITE_KEY` /
  `TURNSTILE_SECRET_KEY` exist — keys were not provided in the pack.
- `qa/srv5.log` etc. are throwaway local server logs.

## [CONFIRM] items touched

(`[CONFIRM]` markers render as chips pre-launch; nothing invented.)

- `dr-divya-sahai.md` (10 markers): degree titles/university/year, FFAC
  title + institute, dental council + registration number, training
  hospitals, Pristine founding year, experience years, languages.
- `faq.md` (5): walk-ins, consultation length, packages/fee details.
- `site-config.json` (15, shown on contact page): second phone
  91168 22231, nearest landmark, catchment localities line, Google Business
  Profile URL, time-slot wording ("Morning 11 am to 1 pm" etc.), and other
  site-wide fields already present.
- GBP embed URL on `MapFacade` remains `[CONFIRM]` — the facade shows the
  text address + "Get directions" link regardless.

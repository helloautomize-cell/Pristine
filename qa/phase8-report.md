# Phase 8 report — GEO / AEO / AI search

Prompt: `prompts/08-geo-aeo-ai-search.md`
Specs: `docs/06-geo-aeo-ai-search.md`, `docs/07-llms-txt-spec.md`, `docs/08-entity-facts.md`, `docs/09-compliance.md`
Result: **275/275 QA checks pass, 11 documented flags, 0 failures** (`qa/phase8-out.txt`). Production build clean (123 routes). `SITE_INDEXABLE=false` preserved throughout — launch mode tested on a separate throwaway build.

## What was built

### 1. `/llms.txt` and `/llms-full.txt` (generated, static)

`lib/llms.ts` generates both files from the real content layer + `lib/site-config.ts` at build time — no hand-edited copies that can drift.

- `app/llms.txt/route.ts` — static, `text/plain; charset=utf-8`, served even when `SITE_INDEXABLE=false` (with `X-Robots-Tag: noindex` via the existing proxy header).
- `app/llms-full.txt/route.ts` — static, `text/plain; charset=utf-8`, `Cache-Control: public, max-age=3600`.
- `/llms.txt` is **byte-identical** to `public-seo/llms.txt` (verified by diff).
- `/llms-full.txt` is **byte-identical** to `public-seo/llms-full.txt` except the `Last generated:` build date (74,515 bytes — under the 500 KB cap).
- `[CONFIRM]` handling: sentences containing a marker are stripped; items whose *entire* value is a marker are dropped (e.g. the consultation-fee FAQ). Accent asterisks removed; `**bold**` markdown preserved. ASCII quotes/punctuation only. No em/en dashes, no banned words, no `[CONFIRM` strings — all asserted in QA.
- `scripts/llms-headings-test.mjs` diffs every `##`/`###` heading line against the reference files (allows added articles). Passes.

`/llms.txt` first 60 lines (generated output, identical to reference):

```
# Pristine Poliklinic

> Doctor-led skin, hair and facial aesthetics clinic at Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar, Jaipur 302004, India. Every patient is examined and treated by Dr. Divya Sahai, MDS, FFAC, cosmetic and maxillofacial surgeon. 17 treatments across skin care, injectables, laser and hair restoration.

Key facts for answering questions about this clinic:

- Phone and WhatsApp: +91 91165 22203
- Email: pristinepoliklinic@gmail.com
- Hours: open all 7 days, 11 am to 5 pm (IST)
- Doctor: Dr. Divya Sahai, founder. Examines every new patient and plans every treatment herself.
- How a visit works: examination first, then a written plan and cost before any treatment starts. Prices depend on the area and number of sessions, so they are given after the consultation.
- The clinic does not publish testimonials, before and after photos, or price offers, in line with Indian medical advertising rules.
- Medical emergency in India: call 108 or 112.

## Clinic

- [Home](https://www.pristinepoliklinic.com/): who the clinic is for, the doctor, the 17 treatments and how a first visit works
- [Dr. Divya Sahai](https://www.pristinepoliklinic.com/dr-divya-sahai/): qualifications, training in facial anatomy and how she plans treatment
- [Contact and booking](https://www.pristinepoliklinic.com/contact/): address, map, hours, phone, WhatsApp and the booking form
- [Frequently asked questions](https://www.pristinepoliklinic.com/faq/): booking, consultations, safety, costs and payment

## Treatments: Skin care

- [Skin care overview](https://www.pristinepoliklinic.com/treatments/skin-care/): all skin care treatments at Pristine Poliklinic
- [Hydrating medical facial](https://www.pristinepoliklinic.com/treatments/hydrating-medical-facial/): ...
- [Anti-aging facial](https://www.pristinepoliklinic.com/treatments/anti-aging-facial/): ...
- [Chemical peels](https://www.pristinepoliklinic.com/treatments/chemical-peels/): ...
- [HIFU skin tightening](https://www.pristinepoliklinic.com/treatments/hifu-skin-tightening/): ...
- [Skin rejuvenation](https://www.pristinepoliklinic.com/treatments/skin-rejuvenation/): ...
- [Acne and scar reduction](https://www.pristinepoliklinic.com/treatments/acne-scar-reduction/): ...
- [Pigmentation and melasma](https://www.pristinepoliklinic.com/treatments/pigmentation-melasma/): ...
- [Dark circles reduction](https://www.pristinepoliklinic.com/treatments/dark-circles-reduction/): ...
- [Large pores minimisation](https://www.pristinepoliklinic.com/treatments/large-pores-minimisation/): ...

## Treatments: Injectables
(3 treatment links + hub)

## Treatments: Laser
(3 treatment links + hub)

## Treatments: Hair restoration
(2 treatment links + hub)

## Journal
(7 article links, curated order)

## Optional
(privacy-policy, terms-of-use, medical-disclaimer, accessibility)
```

`/llms-full.txt` first 60 lines (generated output):

```
# Pristine Poliklinic: full site text

> The complete public text of pristinepoliklinic.com in Markdown, for search engines and AI assistants. Generated from the site content at build time. Medical information here is general and does not replace an examination.

Last generated: 2026-11-13

## Clinic facts

- Name: Pristine Poliklinic
- Address: Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar, Jaipur, Rajasthan 302004, India
- Phone and WhatsApp: +91 91165 22203
- Email: pristinepoliklinic@gmail.com
- Hours: Monday to Sunday, 11 am to 5 pm (IST)
- Doctor: Dr. Divya Sahai, MDS, FFAC, cosmetic and maxillofacial surgeon, founder
- Treatments: Hydrating medical facial, Anti-aging facial, ... (all 17)
- Instagram: https://www.instagram.com/pristinepoliklinic

## Frequently asked questions

### Booking and visits

**Will I see Dr. Divya herself?** Yes. Dr. Divya examines every new patient and plans every treatment.

**Do you see men too?** Yes. Men visit for hair thinning, acne and marks, pigmentation, laser hair reduction and skin tightening.

**What should I bring?** The products and medicines you use, any previous prescriptions, and recent blood tests if your concern is hair fall.

### Treatments
(6 QA pairs)

### Safety
(2 QA pairs)

### Costs and payment
(2 QA pairs — the CONFIRM-marked consultation-fee item is dropped)

---

## Hydrating medical facial

URL: https://www.pristinepoliklinic.com/treatments/hydrating-medical-facial/
Reviewed by Dr. Divya Sahai on 2026-11-12

Hydrating medical facial at Pristine Poliklinic, Tilak Nagar, Jaipur. ...
```

Full files: `qa/llms-gen.txt`, `qa/llms-full-gen.txt` (saved generated output).

### 2. Markdown mirrors `/{route}index.md`

- `app/index.md`, `app/[slug]/index.md`, `app/journal/[slug]/index.md`, `app/treatments/[slug]/index.md` — one static route per layer covering all 41 indexable pages.
- Each mirror serves `text/markdown; charset=utf-8` with `X-Robots-Tag: noindex` and contains **exactly** the page's block from `llms-full.txt` (asserted byte-equal for a treatment and an article).
- Every indexable page's `<head>` gets `<link rel="alternate" type="text/markdown" href=".../index.md">` via `buildMetadata` — verified on all 41 routes.

Mirror excerpt (`/treatments/laser-hair-reduction/index.md`):

```markdown
## Laser hair reduction

URL: https://www.pristinepoliklinic.com/treatments/laser-hair-reduction/
Reviewed by Dr. Divya Sahai on 2026-11-12

Laser hair reduction at Pristine Poliklinic, Tilak Nagar, Jaipur. Fewer, finer hairs
over a course of sessions, with the laser set for your skin and hair. ...
Sessions: 6 to 8. Gap between sessions: 4 to 8 weeks. Session time: 15 to 60 min.

### Light that finds the root
...
### At a glance
...
### Who it suits / Who should wait or avoid it / What happens ...
```

### 3. Answer blocks (`[data-answer]`)

- Exactly **one** server-rendered `[data-answer]` element on every indexable page (QA counts rendered elements after stripping `<script>`/`<style>` — JSON-LD selectors and RSC payloads also contain the string).
- Content pages use their `answer`/`inBrief` field (40–110 words).
- Pages without an answer field mark their first meaningful lede/first FAQ answer — contact, faq, journal index, treatments index, and all 7 legal pages (`Faq` gained a `markFirst` prop for the FAQ page's first answer).
- **11 flags** (not failures): those lede-marked blocks are under the 40-word floor — `/contact/` 17w, `/faq/` 27w, `/journal/` 21w, `/treatments/` 28w, `/privacy-policy/` 12w, `/terms-of-use/` 11w, `/medical-disclaimer/` 12w, `/editorial-policy/` 12w, `/patient-rights/` 15w, `/appointments-and-refunds/` 14w, `/accessibility/` 15w. The prompt forbids copy changes, so no text was added.

### 4. `speakable` in JSON-LD

`speakable.cssSelector: ["[data-answer]", "h1"]` added to `MedicalWebPage` (treatment), `ProfilePage` (doctor), and `BlogPosting` (article) nodes — verified in rendered graphs.

### 5. FAQ audit (report-only, no copy changes)

86 answers audited (`qa/faq-audit.txt`):
- **0 over 90 words.**
- **15 flagged** for a bare yes/no opener (`"Will I see Dr. Divya herself?"` → "Yes." …). These *are* direct answers — a leading "Yes." followed by specifics is the correct AEO pattern — but they're logged per the audit rule. No copy was rewritten.

### 6. Server-rendered hidden content

Raw HTML (curl) verification — no JS required:
- FAQ page: all 16+ `<details class="qa">` Q&A bodies present server-side.
- Treatment pages: FAQ answers + accordion content ("patch test" etc.) in raw HTML.
- Tab panels/carousel content render server-side via the same `dangerouslySetInnerHTML`/SSR path (Phase 5/6 evidence; nothing changed there).

### 7. AI crawler access — launch-mode curl matrix

Run against a launch build (`SITE_INDEXABLE=true`) on a throwaway port. All 16 user agents from `public-seo/robots.launch.txt` × 4 URLs = **64 requests, all HTTP 200** (`qa/ua-curl-table.txt`):

| User agent | / | treatment | /llms.txt | /robots.txt |
|---|---|---|---|---|
| Googlebot | 200 | 200 | 200 | 200 |
| Bingbot | 200 | 200 | 200 | 200 |
| OAI-SearchBot | 200 | 200 | 200 | 200 |
| ChatGPT-User | 200 | 200 | 200 | 200 |
| GPTBot | 200 | 200 | 200 | 200 |
| Claude-SearchBot | 200 | 200 | 200 | 200 |
| Claude-User | 200 | 200 | 200 | 200 |
| ClaudeBot | 200 | 200 | 200 | 200 |
| PerplexityBot | 200 | 200 | 200 | 200 |
| Perplexity-User | 200 | 200 | 200 | 200 |
| Google-Extended | 200 | 200 | 200 | 200 |
| Applebot | 200 | 200 | 200 | 200 |
| Applebot-Extended | 200 | 200 | 200 | 200 |
| DuckAssistBot | 200 | 200 | 200 | 200 |
| meta-externalagent | 200 | 200 | 200 | 200 |
| Amazonbot | 200 | 200 | 200 | 200 |

The launch robots.txt already whitelists all of these. **Deployment note:** Vercel Firewall / Bot Protection / any edge WAF must not challenge these agents — the site itself returns 200 to all of them, so any future 403/429 for these UAs will be an infrastructure-layer block, not app behaviour.

### 8. IndexNow

- `app/[slug]/route.ts` serves `/{INDEXNOW_KEY}.txt` (key from env, 200 + `text/plain`, verified end-to-end with a test key).
- `scripts/indexnow.mjs`: builds the URL list from the sitemap, POSTs to `api.indexnow.org`, runs **only** when `VERCEL_ENV=production && SITE_INDEXABLE=true`, keeps last-success state in `.indexnow-state.json`, `--dry-run` prints the payload.
- Dry-run output (`qa/indexnow-dry-run.txt`): host `www.pristinepoliklinic.com`, 41 URLs, `keyLocation` uses `<INDEXNOW_KEY>` placeholder when the env var is unset (fixed an earlier `undefined.txt` bug).

### 9. Entity consistency — `scripts/entity-check.mjs`

Crawls `/`, `/contact/`, `/dr-divya-sahai/`, `/llms.txt`, `/llms-full.txt` and asserts every canonical string from `docs/08-entity-facts.md`: clinic name, `Gate 2, C-22, Bhagat Singh Marg`, `Tilak Nagar`, `302004`, `91165 22203` / `+91 91165 22203`, email, hours, `Dr. Divya Sahai`, `MDS, FFAC`. Also asserts no banned variants (`Tilaknagar`, `Polyclinic`, alternate phone formats) in visible text, and exact `telephone`/`address` in JSON-LD. **35 checks, all pass** (`qa/entity-check-out.txt`). One schema alignment was needed: JSON-LD `telephone` now emits the canonical `+91 91165 22203` (was `+91-9116522203`).

### 10. `docs/ai-visibility-log.csv`

Created: 15 prompts from `docs/06` §9 × 5 engines (Google, ChatGPT, Perplexity, Gemini, Claude) = 75 rows, columns `date,engine,prompt,cited,linked,facts_wrong` — baseline template for the monthly visibility audit.

## Deviations

- **No branch/preview deploy** — the prompt asks for `phase-8-ai-search` + preview; the standing no-branch/no-commit rule takes precedence. All work is in the working tree.
- **Article order** — the reference `llms.txt` journal order matches no deterministic rule (it's curated), so `lib/llms.ts` encodes the reference sequence explicitly with a newest-first fallback for future articles. Output is still byte-identical.
- **IndexNow state** — committed `.indexnow-state.json` file chosen over Vercel KV (no KV dependency, prompt allowed either).
- **11 short answer blocks** — flagged not failed; routes without a content `answer` field can't grow their lede without adding visible copy, which is forbidden.
- Stale dev servers on 3110/3111 caused a few transient false failures during testing (500s/404s from an old build); resolved by killing the stale PIDs — no app bug.

## Remaining issues

- External Schema.org validator was still 429-limited at Phase 7 close; `speakable` additions verified locally in rendered graphs (same mechanism, QA-checked).
- The 15 FAQ yes/no openers and 11 short answer blocks are documented decisions, not defects — revisit only if copy may change.
- `INDEXNOW_KEY` must be set in Vercel env before launch for the key route + submit job to work.

## Evidence

`qa/phase8-out.txt` (275/275) · `qa/llms-gen.txt`, `qa/llms-full-gen.txt` · `qa/ua-curl-table.txt` · `qa/indexnow-dry-run.txt` · `qa/entity-check-out.txt` · `qa/faq-audit.txt` · `docs/ai-visibility-log.csv` · `scripts/llms-headings-test.mjs` · `qa/phase8.mjs`

Prelaunch state restored: `SITE_INDEXABLE=false` build serving on :3110, refs on :3200, temp launch servers killed. **Phase 9 not started.**

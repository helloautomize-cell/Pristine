# Phase 8: GEO, AEO and AI search (llms.txt, llms-full.txt, answer blocks, IndexNow)

Before starting, confirm these paths exist and list them: `docs/06-geo-aeo-ai-search.md`, `docs/07-llms-txt-spec.md`, `docs/08-entity-facts.md`, `public-seo/llms.txt`, `public-seo/llms-full.txt`, `public-seo/robots.launch.txt`, `resources/content/`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-8-ai-search`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. `SITE_INDEXABLE` stays `false`. Nothing in this phase may change visible copy except as listed below. No dashes, no banned words, no `[CONFIRM` in any machine-readable output.

Read docs/06 and docs/07 fully. The goal: when a person asks an AI assistant or Google about skin and hair treatment in Jaipur, the answer cites this site and names Pristine Poliklinic and Dr. Divya Sahai correctly.

## Build

1. **`/llms.txt`** route handler, generated from content and `lib/site-config.ts`, matching the structure of `public-seo/llms.txt` exactly (docs/07). Static, `text/plain; charset=utf-8`, no trailing-slash redirect.
2. **`/llms-full.txt`** route handler, matching `public-seo/llms-full.txt` structure: clinic facts, site FAQ, each treatment (all sections), each article. Strip `[CONFIRM ...]` and the sentences that depend on it; strip accent asterisks; straight quotes. Write a unit test that diffs the build output against the reference files' headings (the list of `##` and `###` lines must match, allowing for added articles).
3. **Markdown mirrors.** `/{route}index.md` for every indexable page, same text as that page's block in llms-full.txt, plus `<link rel="alternate" type="text/markdown" href="index.md">` in each page head. Served `text/markdown; charset=utf-8`, noindex header always (they are for agents, not for search results).
4. **Answer blocks.** Confirm every indexable page has exactly one `[data-answer]` element near the top with the content's `answer` / `inBrief` text, rendered on the server, 40 to 110 words. Add `speakable` (`cssSelector: ['[data-answer]','h1']`) to MedicalWebPage, ProfilePage and BlogPosting nodes.
5. **Question headings.** Where a treatment H2 is a label ("Aftercare"), keep the visible label, but make sure each FAQ question is phrased the way people ask (they already are; do not rewrite copy). Report any FAQ answer longer than 90 words or whose first sentence does not answer the question.
6. **Server-rendered hidden content.** Playwright + `curl`: on every route, all FAQ answers, tab panels, carousel slides and accordion bodies are in the raw HTML.
7. **AI crawler access.** With a local production build in the launch state, request `/`, a treatment page, `/llms.txt` and `/robots.txt` with each user agent listed in `robots.launch.txt` (`curl -A`). All must return 200. Document any Vercel Firewall or bot protection setting that must stay off for these agents.
8. **IndexNow.** Key file route (`/{INDEXNOW_KEY}.txt`), and `scripts/indexnow.mjs` that posts changed URLs (sitemap `lastModified` newer than the last successful run, stored in a Vercel KV entry or a committed `.indexnow-state.json`, your choice, report it) to `https://api.indexnow.org/indexnow`. Runs only when `VERCEL_ENV=production` and `SITE_INDEXABLE=true`, via a Vercel deploy hook or a post-deploy GitHub Action. Dry-run mode prints the payload.
9. **Entity consistency check.** `scripts/entity-check.mjs`: crawl the build and assert that the clinic name, address string, phone formats, email and hours appear exactly as in `docs/08-entity-facts.md` wherever they appear (footer, contact, JSON-LD, llms files). Fail on any variant spelling ("Tilaknagar", "Polyclinic", a different phone format in visible text).
10. **Monitoring sheet.** Create `docs/ai-visibility-log.csv` with the 15 prompts from docs/06 section 9 as rows and columns for date, engine (ChatGPT, Perplexity, Gemini, Copilot, Google AI Overview), cited (yes/no), linked (yes/no), facts wrong.

## Acceptance

- `/llms.txt` and `/llms-full.txt` outputs attached to the report (first 60 lines of each) and their tests passing (docs/07 Tests).
- Markdown mirror for one treatment attached.
- curl table: user agent, URL, status.
- `entity-check` and hidden-content tests pass.
- IndexNow dry-run payload attached.

## Report
- What was built, by part; deviations and why
- The outputs listed above
- Tests run and results
- FAQ answers flagged in step 5
- Remaining issues
STOP after this. Do not start Phase 9.

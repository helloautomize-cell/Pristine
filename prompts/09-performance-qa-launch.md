# Phase 9: Performance, full QA, launch check and go-live

Before starting, confirm these paths exist and list them: `docs/09-compliance.md`, `docs/10-qa-acceptance.md`, `docs/11-confirm-list.md`, `docs/04-technical-seo.md`, `docs/06-geo-aeo-ai-search.md`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-9-launch`. Deploy a preview. Do not merge to main until I approve. **Do not switch `SITE_INDEXABLE` to true** until I write "launch" in this session.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`.

## Part A: Performance

1. Run Lighthouse (mobile, simulated throttling) 3 times on the deployed preview for `/`, `/treatments/laser-hair-reduction/`, `/dr-divya-sahai/`, `/contact/`, `/journal/why-hair-falls-and-what-can-help/`. Report medians. Targets in docs/10 section 4.
2. Fix what misses: bundle analysis (`@next/bundle-analyzer`), move anything not needed for first paint behind dynamic import, check GSAP is not in the server or shared chunk for pages that do not animate, check images have `sizes`, only the hero is preloaded, no `content-visibility:auto` above the fold, fonts preloaded only for Figtree.
3. Confirm LCP with a direct trace (Chrome DevTools Performance or WebPageTest) if Lighthouse's estimate looks inflated.
4. Add Vercel Speed Insights (cookieless).

## Part B: Full QA suite (Playwright, runs in CI on every PR)

Implement every test in docs/10 that is not already in the repo, as one suite, with `--trace off` by default:
- Visual: no horizontal overflow at 320, 390, 768, 1024, 1440, 1920 on every route.
- Motion: the slow and fast scroll check (no element left mid-animation), reduced motion, JS disabled.
- Accessibility: axe on every route, keyboard paths, nested interactives, tap targets.
- SEO and AI: metadata vs `docs/seo-meta.csv`, canonical, JSON-LD rules, redirects, robots in both states, llms files, markdown mirrors, hidden content in raw HTML, entity check.
- Forms: all cases from Phase 5.
- Consent: zero requests to GA, Maps or YouTube before Accept or click.
- Mobile section height: no non-hero section taller than 1.3 times the viewport at 390x844 (report exceptions with screenshots instead of forcing them).

## Part C: `npm run launch-check`

A script that builds in production mode with `SITE_INDEXABLE=true` and `SITE_URL=https://www.pristinepoliklinic.com` and fails on:
1. Any `[CONFIRM` in content, HTML, JSON-LD or llms files (print the list grouped by file, so it can be worked through with `docs/11-confirm-list.md`).
2. Em or en dashes, banned words and AI-tone words (docs/09 sections 3 and 4) in rendered output.
3. Missing H1, canonical, description, ReviewerBox (treatments and articles), emergency line (footer and contact).
4. JSON-LD containing AggregateRating, Review or offers.
5. Pre-ticked checkboxes.
6. Any console error on any route.
7. Comments in client bundles mentioning AI tools, `console.log`, `data-testid`, lorem ipsum, TODO.
8. Lighthouse budgets (optional flag `--lighthouse` against a URL).

Today it is expected to fail on [CONFIRM] items only. Report the list.

## Part D: Go-live runbook (write `docs/LAUNCH.md`, do not execute)

1. Answer every item in `docs/11-confirm-list.md`; `launch-check` passes.
2. Add the domain in Vercel, set apex to www redirect (one hop), verify HTTPS.
3. Set production env: `SITE_INDEXABLE=true`, `SITE_URL`, Resend key and verified domain (SPF, DKIM, DMARC; never touch MX), Turnstile keys, GA4 ID, IndexNow key.
4. Deploy. Check: robots.txt is the launch file, no X-Robots-Tag, sitemap full, llms files live, every old URL redirects.
5. Google Search Console (domain property): verify, submit sitemap, request indexing for home, the 4 hubs and the doctor page.
6. Bing Webmaster Tools: import from Search Console, submit sitemap, confirm IndexNow key. Run the first IndexNow submission with all URLs.
7. Update Google Business Profile website link (with UTM), hours, services list and description from docs/08. Same for Practo, Justdial, Facebook and Instagram.
8. Day 1, 7, 28: Search Console coverage and 404s from old URLs; Core Web Vitals; first entries in `docs/ai-visibility-log.csv`.

## Acceptance

- Lighthouse medians table meeting targets (or a clear list of what misses and why).
- CI run link with the full suite green except `launch-check`.
- `launch-check` output listing only [CONFIRM] items.
- `docs/LAUNCH.md` written.

## Report
- What was built, by part; deviations and why
- Lighthouse medians
- Test suite results
- The [CONFIRM] list from launch-check
- Remaining issues
STOP after this. Do not set SITE_INDEXABLE=true until I write "launch".

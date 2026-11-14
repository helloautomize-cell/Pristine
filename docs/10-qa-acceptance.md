# 10. QA and acceptance

A phase is accepted only when its items below pass and the report includes the evidence.

## 1. Visual parity with the design reference

- Screenshots at **390x844, 768x1024, 1440x900** of every page built in the phase, side by side with the same page from `resources/design-reference/` (serve it locally and screenshot with the same viewport). Put them in `qa/screens/{phase}/`.
- Allowed differences: real map, real form behaviour, fonts rendering via next/font, content that changed in `resources/content/`. Anything else is a bug or a reported deviation.
- No horizontal scroll at any width from 320 to 1920 (`document.documentElement.scrollWidth <= innerWidth`).

## 2. Motion

- Scroll through every page slowly and quickly (Playwright: `mouse.wheel` in 200px steps with 50ms waits, then jump to bottom). After scrolling, **no element may be left with opacity below 1 or a transform offset** unless it is decorative and intended (marquee, hero columns). This catches the "animation stuck half way" bug fixed in the reference.
- With `prefers-reduced-motion: reduce` emulated: no element moves; all content visible at first paint.
- With JavaScript disabled: all content visible and readable.

## 3. Accessibility (WCAG 2.2 AA)

- axe-core via `@axe-core/playwright` on every route: zero violations.
- Keyboard: Tab reaches every interactive element in order, focus is visible, mega menu opens with Enter and closes with Esc, carousels have pause buttons, skip link works.
- Nested interactive check: `a a, a button, button a, button button` count is 0 on every route.
- Tap targets 48px minimum on mobile.

## 4. Performance (Lighthouse, mobile, medians of 3 runs on the deployed preview)

| Metric | Target |
|---|---|
| Performance | 90 or more (pre-launch noindex lowers SEO only) |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 after launch |
| LCP | under 2.5s |
| CLS | under 0.1 (target 0) |
| TBT | under 200ms |
| Home first-load JS | 230 KB gzipped or less |

Only the hero image is preloaded. Fonts self-hosted. Map and video load on click.

## 5. SEO and AI search

- Every indexable route: one H1, unique title (60 or less) and description (155 or less) matching `docs/seo-meta.csv`, absolute self canonical with trailing slash, `lang="en-IN"`, OG tags.
- JSON-LD tests from docs/05.
- `curl` of each treatment page contains the `answer` text, every FAQ answer, every step and every risk in the raw HTML.
- llms tests from docs/07.
- All redirects from `public-seo/redirects.json`: one 301 hop, then 200.
- `SITE_INDEXABLE=false`: robots disallow, X-Robots-Tag noindex, meta noindex on every route and on `*.vercel.app`.

## 6. Forms

- Validation messages, focus moves to the error summary, data kept on error.
- Under-18 rule: age below 18 requires the guardian box and guardian name.
- Honeypot and minimum fill time block bots; Turnstile when keys exist.
- Success redirects to `/thank-you/?type=appointment`; failure shows Call and WhatsApp buttons.
- Works with JavaScript disabled (Server Action with progressive enhancement).
- The email to the clinic contains the field table, the source page, IST time and the exact consent text.

## 7. Compliance

`npm run launch-check` passes (docs/09 section 5).

## 8. Report format (end of every phase)

```
## Report
- What was built, by part; deviations and why
- Screenshots: paths in qa/screens/{phase}/
- Tests run and results (paste the summary lines)
- Lighthouse medians (when relevant)
- Remaining issues and [CONFIRM] items touched
```

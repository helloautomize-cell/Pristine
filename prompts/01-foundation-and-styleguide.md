# Phase 1: Foundation, design tokens, image pipeline and styleguide

Before starting, confirm these paths exist and list them: `README.md`, `docs/00-project-brief.md`, `docs/01-design-system.md`, `docs/02-sitemap-and-routes.md`, `resources/design-reference/index.html`, `resources/design-reference/assets/site.css`, `resources/design-reference/assets/inner.css`, `resources/design-reference/assets/site.js`, `resources/design-reference/defs.html`, `resources/content/site-config.json`, `resources/images/`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-1-foundation`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: the list in `prompts/00-devin-session-rules.md` applies in full. In short: Figtree + Instrument Serif italic accent only; tokens from docs/01 only; no arches, no card tilt or hover movement, no hero gradient, no leaves; 17px body, 48px targets, 4.5:1 contrast; reduced motion; no dashes; no banned words; noindex until launch.

## Read first

`docs/00`, `docs/01` (all of it), `docs/02` (content model and images sections). Open `resources/design-reference/index.html` and one treatment page (`resources/design-reference/laser-hair-reduction.html`) in a browser at 1440 and 390 wide and scroll them fully so you know the target.

## Build

1. **App.** Create the Next.js app at the repo root next to `resources/` without touching it: App Router, TypeScript strict, Tailwind v4, ESLint (next/core-web-vitals), Prettier. `next.config.ts`: `trailingSlash: true`, `poweredByHeader: false`, `images.formats: ['image/avif','image/webp']`, `productionBrowserSourceMaps: false`.
2. **Environment.** `lib/env.ts` validated with Zod: `SITE_URL` (default `https://www.pristinepoliklinic.com`), `SITE_INDEXABLE` (default `false`), `RESEND_API_KEY`, `BOOKING_TO_EMAIL`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `GA4_ID`, `INDEXNOW_KEY` (all optional except the first two). Add `.env.example`.
3. **Indexing switch now, not later.** `middleware.ts` adds `X-Robots-Tag: noindex, nofollow` to every response when `SITE_INDEXABLE` is not `true` or the host is not the production host. `app/robots.ts` returns `Disallow: /` in that case. Root layout adds the robots meta accordingly.
4. **Tokens.** Every colour, radius, shadow, easing and gutter from docs/01 as CSS variables in `app/globals.css` and mapped into Tailwind with `@theme`. Base styles: body 17px/1.65 Figtree, `--ink` text, white background, `html { overflow-x: clip }`, focus-visible ring in `--plum`, `::selection`.
5. **Fonts.** `next/font/google`: Figtree (400, 500, 600, 700, 800, preload), Instrument Serif (400 italic and normal, no preload), Noto Sans Devanagari (400, 600, no preload, applied only via a `.hi` class). Expose as `--sans`, `--serif`, `--deva`.
6. **Site config.** `lib/site-config.ts` typed from `resources/content/site-config.json` (import the JSON, validate with Zod). `lib/whatsapp.ts`: `waLink(pageTitle)` builds `https://wa.me/919116522203?text=` with "Hello, I would like to book a consultation. (From: {pageTitle})".
7. **Content loader.** `lib/content/` reads `resources/content/**` with gray-matter, validates with the Zod schemas in docs/02, and fails the build on any error with the file name and field. Export `getTreatments()`, `getTreatment(slug)`, `getHubs()`, `getArticles()`, `getArticle(slug)`, `getLegal(slug)`, `getFaq()`, `getDoctor()`, `getHome()`. Markdown to HTML with remark + rehype (`rehype-slug`, `rehype-autolink-headings` off, external links `rel="noopener"`).
8. **ConfirmChip.** A rehype plugin and a React component that turn `[CONFIRM ...]` into `<mark class="confirm">` in development and remove it in production (`NODE_ENV=production` and `SITE_INDEXABLE=true`). Collect every marker into `.confirm-report.json` at build.
9. **Icons.** Port every `<symbol>` in `resources/design-reference/defs.html` to `components/icons/` as a typed `<Icon name="..." />` (24px, `currentColor`, `aria-hidden` unless labelled).
10. **Images.** `scripts/process-images.mjs` with sharp, run by `npm run images`: read `resources/images/**`, write `public/images/**` with the same folder structure; never upscale; long edge 2400px max; JPEG q85 progressive (mozjpeg); PNG cutouts keep alpha (and also write a WebP with alpha); strip all metadata; convert to sRGB. Write `public/images/alt-text.json` (path to alt, collected from the content files). Copy `resources/images/brand/*.svg` to `public/brand/`. Favicons from the monogram SVG (`app/icon.svg`, `app/apple-icon.png` 180px on `--plum`).
11. **Motion base.** `components/motion/` with a `useGsap(scope, fn)` hook: dynamic-imports gsap and ScrollTrigger on the client, registers once, wraps work in `gsap.context`, reverts on unmount and route change, does nothing under reduced motion. Include the transition guard and the refresh-on-layout-change logic from the top of `resources/design-reference/assets/site.js` (rewrite it cleanly in TypeScript). Add `<html class="js">` via a tiny inline script so CSS can keep content visible without JS.
12. **Base components** (docs/01 section 4): Button (plum, ghost, light; with the arrow chip; magnetic only on fine pointers), BookButton, Eyebrow, Heading with accent support (`*text*` becomes `<span class="serif">`), Lede, Crumbs, TreatmentCard, Glance, FAQ (native details), ReviewerBox, EmergencyNote, ConfirmChip, MapFacade (static image + button, no iframe yet), Section and Container.
13. **/styleguide/** (noindex, excluded from sitemap, returns 404 when `SITE_INDEXABLE=true`): swatches with contrast ratios, type scale, all buttons and states, every icon, a TreatmentCard grid using 4 real treatments, Glance with real data, FAQ with 3 real questions, ReviewerBox, EmergencyNote, ConfirmChip, a motion demo block (reveal, word light-up, marquee), all at 390 and 1440.

## Acceptance

- `npm run build` passes with zero type errors; content validation passes for all files in `resources/content/`.
- `npm run images` produces `public/images/**` and `alt-text.json`; report total size before and after.
- /styleguide/ screenshots at 390 and 1440 next to the design reference home page.
- Lighthouse accessibility 100 on /styleguide/; no console errors.
- curl of the preview shows `X-Robots-Tag: noindex, nofollow` and robots.txt `Disallow: /`.

## Report
- What was built, by part; deviations and why
- Screenshots: `qa/screens/phase-1/styleguide-390.png`, `styleguide-1440.png`
- Tests run and results; content validation output
- Remaining issues
STOP after this. Do not start Phase 2.

# Pristine Poliklinic website: build pack

Everything a coding agent needs to build pristinepoliklinic.com in Next.js, phase by phase, with the design, content, SEO, GEO and AEO work already decided.

## What is in this pack

| Folder | What it holds | Who reads it |
|---|---|---|
| `prompts/` | Ten phase prompts, run one at a time, in order | You paste each into Devin |
| `docs/` | The spec: brief, design system, routes, SEO, schema, AI search, compliance, QA | Devin reads the ones each prompt names |
| `resources/content/` | All site copy as Markdown with typed frontmatter (17 treatments, 7 articles, 7 legal pages, doctor, home, hubs, FAQ, site config) | The app reads these at build time |
| `resources/design-reference/` | The approved static design (open `index.html` in a browser). Visual source of truth for layout, spacing and motion | Devin, side by side with its build |
| `resources/images/` | Full-resolution originals (doctor, clinic, treatments, journal) and the logo SVGs | `scripts/process-images.mjs` |
| `public-seo/` | Ready robots.txt (pre-launch and launch), llms.txt, llms-full.txt (reference output), redirects | Phase 7 copies or regenerates them |

## How to run it with Devin

1. Create an empty GitHub repo (for example `pristine-site`), unzip this pack at its root and commit it as the first commit on `main`.
2. Give Devin access to the repo. Start a session and paste `prompts/00-devin-session-rules.md` first. It sets the ground rules for every later session.
3. Paste `prompts/01-foundation-and-styleguide.md`. Wait for the report and the preview link. Review it against `resources/design-reference/`. Approve or send fixes.
4. Only after approval, paste the next prompt. Each prompt ends with STOP so Devin never runs ahead.
5. Before launch, work through `docs/11-confirm-list.md` with Dr. Divya. Every `[CONFIRM]` in the content must be answered, or the launch check fails on purpose.

| # | Prompt | Result |
|---|---|---|
| 00 | Session rules | Devin's standing instructions (paste once per new session) |
| 01 | Foundation and styleguide | Next.js app, tokens, fonts, images pipeline, /styleguide |
| 02 | Global shell | Header, mega menu, footer, mobile bar, cookie banner, breadcrumbs, WhatsApp |
| 03 | Home page | All 12 home sections including Hero A (Skyline) |
| 04 | Treatment template and hubs | 17 treatment pages and 4 hub pages from Markdown |
| 05 | Doctor, contact, FAQ, booking form | Doctor profile, contact with the DPDP-ready form, FAQ, thank-you, 404 |
| 06 | Journal and legal | Journal list, 7 articles, 7 legal pages |
| 07 | Technical SEO and schema | Metadata, canonicals, sitemap, robots switch, redirects, JSON-LD graph, OG images |
| 08 | GEO, AEO and AI search | llms.txt, llms-full.txt, answer blocks, entity facts, IndexNow, AI crawler policy |
| 09 | Performance, QA and launch check | Lighthouse budgets, Playwright suite, launch-check script, go-live steps |

## Decisions already made (do not reopen)

- Hero: **Option A, "Skyline"**: Dr. Divya's standing cutout in front of seven rising lavender columns, a three-line headline on the left, credentials and booking on the right, and a plum marquee bar at the bottom.
- Palette: plum and lavender from the clinic's Instagram identity. Logo unchanged.
- Fonts: Figtree, Instrument Serif italic (accent only), Noto Sans Devanagari.
- No arch-shaped windows, no tilted or hover-moving cards, no leaf or botanical motifs, no gradients behind the hero.
- No testimonials, ratings, before and after photos, prices on the site, or device and drug brand names.

## Contacts in the content

Pristine Poliklinic, Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar, Jaipur 302004. Phone and WhatsApp 91165 22203. pristinepoliklinic@gmail.com. Open every day, 11 am to 5 pm.

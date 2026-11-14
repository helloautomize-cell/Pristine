# 03. Redirects from the old site

The old site (Websites91 / IM Creator) used URLs without trailing slashes or extensions. Every old URL gets a **single 301 hop** to its final URL with a trailing slash. No chains: the destination must return 200 directly.

The full list is `public-seo/redirects.json` (Next.js `redirects()` format, each source listed with and without a trailing slash) and `public-seo/redirects.csv` (for review).

| Old URL | New URL | Why |
|---|---|---|
| `/pristinepoliklinic`, `/index`, `/home` | `/` | Duplicate home pages |
| `/about-us` | `/dr-divya-sahai/` | About was the doctor's page |
| `/contact-us`, `/gallery2` | `/contact/` | Gallery was clinic photos; contact now shows them |
| `/testimonials` | `/` | Testimonials are not allowed (docs/09). Redirect, do not keep the page |
| `/blog` | `/journal/` | |
| `/treatments` | `/treatments/skin-care/` | Old "Advanced skin" hub |
| `/injectable-fillers`, `/laser-treatments`, `/hair-restoration` | the matching hub | |
| `/hydrafacial` | `/treatments/hydrating-medical-facial/` | Brand name removed |
| `/hifu` | `/treatments/hifu-skin-tightening/` | |
| `/pigmentation-melasma-treatment` | `/treatments/pigmentation-melasma/` | |
| `/large-pores-minimization` | `/treatments/large-pores-minimisation/` | Indian English spelling |
| `/dermal-fillers-for-volume-restoration` | `/treatments/dermal-fillers/` | |
| `/botox-for-wrinkle-reduction` | `/treatments/anti-wrinkle-injections/` | Brand name removed |
| `/laser-hair-removal` | `/treatments/laser-hair-reduction/` | "Removal" implies a permanent result |
| `/advanced-regrowth` | `/treatments/advanced-hair-regrowth/` | |
| other 8 treatment pages | `/treatments/[same-slug]/` | |
| `/11-aug` `/4-march` `/13-aug` `/13-aug2` `/14-aug` `/14-aug2` `/botox-treatment-jaipur` | the 7 journal posts | Dated slugs replaced by topic slugs |

Implementation:
- `next.config.ts` imports `public-seo/redirects.json` (copy it to `config/redirects.json` in phase 7) and returns it from `async redirects()`.
- Also add case-insensitive handling: old builders sometimes linked `/About-Us`. Use `middleware.ts` to lower-case the path and redirect once if it differs, only for paths that match an old URL.
- Any old URL not in the list that still gets traffic in Search Console after launch: add it, never send it to a soft 404.
- Test: a Playwright test requests every `source` and asserts one 301 to the exact `destination`, then 200.

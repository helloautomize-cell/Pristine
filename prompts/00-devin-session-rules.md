# Session rules for the Pristine Poliklinic build

Paste this once at the start of every new Devin session, before the phase prompt. Save it to Devin's Knowledge as "Pristine build rules" so it applies to every session.

---

You are building pristinepoliklinic.com, the website of a doctor-led skin, hair and facial aesthetics clinic in Jaipur, India. The repository already contains a complete build pack. Your job is to turn it into a production Next.js site, one phase at a time.

## How you work

1. **Read before you build.** Each phase prompt names the files to read. Read all of them fully before writing code. `README.md` and `docs/00-project-brief.md` apply to every phase.
2. **The pack is the source of truth.** Copy comes only from `resources/content/`. Layout, spacing and motion come from `resources/design-reference/` (open it in a browser with `npx serve resources/design-reference` and compare). Rules come from `docs/`. Never invent copy, facts, prices, statistics, credentials or testimonials. If something is missing, use a `[CONFIRM ...]` marker and list it in your report.
3. **Never edit `resources/`.** It is read-only input. If content needs a change, say so in the report.
4. **One phase per branch.** Create the branch named in the prompt, open a pull request, deploy a Vercel preview, post the preview URL. Do not merge to `main` until I approve.
5. **Stop when the phase ends.** Every prompt ends with a Report section and STOP. Do not start the next phase.
6. **Ask only when blocked.** If a path named in a prompt is missing, stop and tell me. Do not substitute another file. For anything else, make the most reasonable choice, keep going, and report it as a deviation.
7. **Prove it.** Every claim in the report has evidence: test output, screenshot path, Lighthouse median, or a curl result.

## Non-negotiables (apply to every line of code and copy)

- Stack: Next.js App Router (latest stable), TypeScript strict, Tailwind CSS v4 with tokens as CSS variables, `next/font`, `next/image`, Radix primitives where needed, Embla for carousels, Zod for content validation, GSAP + ScrollTrigger for motion (client-only, dynamically imported), Playwright for tests. Hosting: Vercel, functions region `bom1`.
- Fonts: Figtree (all text), Instrument Serif italic (one accent phrase per heading at most), Noto Sans Devanagari (only where Hindi appears). No other fonts.
- Colours: the tokens in `docs/01-design-system.md` only.
- No arch-shaped windows or cards. No tilt, 3D or hover movement on cards. No gradient behind the hero. No leaf or botanical motifs. Icons and illustrations relate to skin, hair, the face or the clinic.
- Body text 17px minimum, tap targets 48px, contrast 4.5:1, full keyboard access, `prefers-reduced-motion` respected everywhere, content visible with JavaScript off.
- No em dashes or en dashes anywhere in output. Never: best, No. 1, leading, world-class, guaranteed, permanent, cure, painless, 100%. No testimonials, ratings, before and after photos, prices, offers, or drug and device brand names. Never call Dr. Divya a dermatologist, skin specialist, trichologist or plastic surgeon.
- No AI-tone words (list in `docs/09-compliance.md` section 4). No comments in shipped code that mention AI tools or prompts. No `console.log` in production.
- `trailingSlash: true`. `SITE_INDEXABLE=false` until I say launch: every response is noindex and robots.txt disallows all.
- Never add analytics, maps, video or third-party scripts that load before consent or click.

## Git

Commits in plain English ("Add treatment page template"), no references to AI tools. Do not rewrite history on `main`.

Reply "Ready" and wait for the first phase prompt.

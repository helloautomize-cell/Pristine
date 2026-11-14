# 01. Design system

The approved design lives in `resources/design-reference/`. Open it in a browser (any static server, for example `npx serve resources/design-reference`) and match it. This document gives the exact values so you do not have to reverse-engineer CSS. `resources/design-reference/assets/site.css` and `inner.css` are the reference stylesheets: read them, port the values, do not import them.

## 0. Non-negotiables (repeat in every phase)

1. Fonts are fixed: **Figtree** (all UI and body), **Instrument Serif italic** (one accent phrase per heading at most), **Noto Sans Devanagari** (only if Hindi text is added). All via `next/font/google`, self-hosted, `display: swap`. Preload only Figtree.
2. White or very light lavender backgrounds. Ink text is `--ink`, never pure black.
3. **No arch-shaped windows or cards anywhere.** Rounded rectangles only (radius 16 to 32px).
4. **No tilt, 3D or hover movement on cards** (no translate, rotate or scale on hover). Hover may change shadow, border colour or reveal an arrow only.
5. **No gradient behind the hero.** No leaf, plant or botanical motifs. Illustrations and icons must relate to skin, hair, face or the clinic.
6. Body text at least 17px, tap targets at least 48px, contrast at least 4.5:1.
7. All motion respects `prefers-reduced-motion: reduce` (content shows in its final state, no movement).
8. No em dashes or en dashes in any rendered text or JSON-LD. Use "to" for ranges.
9. Content must be fully visible with JavaScript off. Animations start from the visible state in CSS and are applied by JS only (`.js` class on `<html>`).

## 1. Colour tokens

```css
:root{
  --plum:#5B2C83;        /* primary: buttons, links, accents */
  --plum-deep:#3A1E52;   /* headings on light tint, footer */
  --plum-500:#7650A0;
  --plum-100:#EEE6F5;
  --plum-50:#F8F4FB;     /* panels, chips */
  --lav:#8879B0;  --lav-soft:#C9BEE3;  --lav-glow:#B9A6E8;
  --blush:#F4E1EC; --rose:#E7B8C8;
  --ink:#241B2C;  --ink-2:#5E5668;  --line:#E9E3EF;
  --night:#170C20; --night-2:#24122F;   /* dark sections, CTA band */
  --white:#FFFFFF; --ok:#3FBF86; --red:#B42318;  /* red: emergency line only */
  --confirm-bg:#FFF4C2; --confirm-fg:#6B5300;  /* [CONFIRM] chip, dev only */
  --grad:linear-gradient(110deg,#6A35A0 0%,var(--plum) 40%,var(--plum-deep) 100%); /* primary button only */
  --ease:cubic-bezier(.22,1,.36,1);
  --gl:max(20px,env(safe-area-inset-left,0px)); --gr:max(20px,env(safe-area-inset-right,0px));
}
```

Hero background: flat `#F3ECF9`. Hero columns: `#EADFF4`, `#DCCFEE`, `#CDBDE6`, `#BBA7DC` (light to dark toward the centre).

Map these to Tailwind v4 with `@theme { --color-plum: #5B2C83; ... }` so classes like `bg-plum` and `text-ink-2` work.

## 2. Type

| Role | Spec |
|---|---|
| Hero H1 | Figtree 700, `clamp(46px,5.8vw,98px)`, line-height .94, letter-spacing -.045em. Mobile `clamp(42px,12.6vw,60px)` |
| Inner page H1 (`.ih1`) | Figtree 800, `clamp(46px,6.6vw,108px)`, line-height .92, letter-spacing -.055em |
| H2 (`.h2`) | Figtree 700, `clamp(36px,5vw,72px)`, line-height 1, letter-spacing -.045em, max-width 16ch |
| H3 | Figtree 600, 22 to 26px, line-height 1.2 |
| Accent | Instrument Serif italic 400, letter-spacing -.02em, colour `--plum` on light, `--lav-soft` on dark |
| Eyebrow | Figtree 600, 12.5px, letter-spacing .18em, uppercase, `--plum` |
| Lede | Figtree 400, 19 to 21px, line-height 1.55, `--ink-2` |
| Body | Figtree 400, 17px, line-height 1.65; article body max 68ch |
| Small | 14 to 15px, never below 13px |

## 3. Shape, spacing, shadow

- Radius: buttons and pills 999px; cards 24 to 28px; images 24px; small chips 12px.
- Container: max-width 1280px, side gutters `--gl` / `--gr` (20px minimum).
- Section padding: 120px desktop, 72px mobile.
- Shadows: card `0 26px 50px -34px rgba(58,30,82,.45)`; raised `0 40px 70px -40px rgba(58,30,82,.45)`; button `0 18px 36px -16px rgba(91,44,131,.85)`.

## 4. Components (names to use in code)

| Component | Spec |
|---|---|
| `Button` variants `plum`, `ghost`, `light` | 54px tall (48px mobile), pill, label + 36px round arrow chip on the right for `plum`. Magnetic pull up to 8px on fine pointers only |
| `BookButton` | `plum` button "Book a consultation", always links to `/contact/#book` |
| `Header` | Fixed, 84px, shrinks to 68px after 40px scroll; white glass (`rgba(255,255,255,.82)`, `backdrop-filter: blur(18px) saturate(160%)`) on all pages (the hero is light). Centre pill nav with mega menu for Treatments. Right: phone link + BookButton |
| `MegaMenu` | Solid white, 16px radius, 4 columns (one per group) + a 220px doctor card column. Radix NavigationMenu, explicit grid widths. Hover intent 120ms, Esc closes |
| `MobileBar` | Below 1024px: fixed bottom bar, `--plum` at 94% with blur, top corners 16px, 3 buttons (Book, Call, WhatsApp), 64px tall + safe area. Hidden while a form field has focus and on /thank-you/ |
| `Footer` | `--night` background. Logo (white), address, hours, phone, WhatsApp, email (obfuscated), Get directions. Columns: the 4 treatment groups, Clinic (Dr. Divya, Contact, FAQ, Journal), Legal (7). Emergency line. © line with "Information on this site is general and does not replace a consultation." |
| `Crumbs` | Every inner page, with BreadcrumbList JSON-LD |
| `TreatmentCard` | Icon tile (24px line icon on `--plum-50`), name, one line, stretched link. No hover movement |
| `Glance` | 4 fact tiles (Sessions, Session time, Results, Downtime) |
| `LayerDiagram` | SVG of skin layers (epidermis, dermis, fat, muscle) with the treated layers highlighted; see `services.py` `layer_svg()` in the reference |
| `StepList` | Numbered steps with a progress rail that fills on scroll |
| `CourseTrack` | Horizontal timeline (Day 0, Week 4, ...) |
| `FAQ` | Native `<details>`, all answers in initial HTML |
| `ReviewerBox` | Avatar, "Medically reviewed by Dr. Divya Sahai, MDS, FFAC", "Last reviewed 12 Nov 2026" |
| `EmergencyNote` | "Medical emergency? Call 108 or 112." in `--red`, tel links |
| `ConfirmChip` | Renders `[CONFIRM ...]` as a yellow chip in development; renders nothing in production; `launch-check` fails if any remain |
| `MapFacade` | Static image + "Show map" button; iframe (Google Maps embed) only after click |
| `CTASection` | `--night` background, H2 with accent, one line, BookButton + phone + WhatsApp |

## 5. Hero A ("Skyline"): exact spec

Reference: `resources/design-reference/index.html`, section `.heroA`. CSS: `resources/design-reference/hero-a.css`.

Desktop (1024px and up):
- Section: `height:100svh; min-height:720px; max-height:1100px; background:#F3ECF9; overflow:hidden`.
- **Stage:** 7 columns centred, `width:min(52vw,760px)`, sitting on the marquee bar, height = section minus 174px. Heights 44, 62, 82, 100, 86, 66, 48 percent; colours light to dark toward the centre (section 1). Radius `4px 4px 0 0`, gap 10px. Columns 1, 2, 6, 7 carry vertical labels Skin, Injectables, Laser, Hair (11px, uppercase, .2em tracking, 70% opacity).
- **Doctor:** `dr-divya-sahai-standing-cutout` centred, bottom aligned to the bar, `height:min(80svh, 100% - 150px)`, in front of the columns. This is the LCP image: `priority`, `fetchPriority="high"`, sizes for 628x1319 intrinsic.
- **Left:** eyebrow at top 132px; H1 bottom-left at bottom 120px, three lines, line 3 in serif accent.
- **Right:** info block bottom-right (width 300px): live status pill, name in Instrument Serif 36px, credentials line, one sub-line, BookButton + phone.
- **Bar:** 64px `--plum` band at the bottom with an italic serif marquee (25px, white, lavender slashes), 42s loop.

Mobile (860px and below): a normal column flow: eyebrow, H1, credentials + buttons, then the doctor over the columns (stage 92vw wide, 48svh tall), then the bar. Name, sub-line and live pill hidden. The H1, Book button and the doctor's face must all be visible at 390x844.

Motion: on load the columns grow from the bottom (scaleY 0 to 1, 1.4s, stagger .07s from the centre, expo out); H1 lines slide up from a mask (yPercent 110 to 0, 1.2s, stagger .1s); info fades up; bar slides up. **The doctor image is never hidden at first paint** (no opacity 0 on the LCP element). On fine pointers, columns near the cursor rise up to 13 percent (Gaussian falloff, 260px). Scroll: doctor moves -4 percent, columns +8 percent (scrubbed). Reduced motion: none of this; marquee stops.

## 6. Motion system

The reference uses GSAP 3.12.5 + ScrollTrigger. Keep GSAP (it is about 45 KB gzipped with ScrollTrigger) but load it only in client components with dynamic import after hydration, never in the server bundle.

Rules learned from the reference build (each one fixed a real bug):
1. **Never let CSS transitions fight GSAP.** Elements animated by GSAP must not have `transition: transform` or `transition: opacity` while the tween runs. Use the guard pattern from `resources/design-reference/assets/site.js` (top of file), or simply keep transitions off any element that GSAP animates.
2. **Refresh ScrollTrigger after layout changes:** on every `img` load, on `document.fonts.ready`, and on body height changes over 40px (ResizeObserver, debounced 180ms). Set `ScrollTrigger.config({ ignoreMobileResize: true })`.
3. Reveal: `from({ y: 16 to 40, opacity: 0 })`, 0.8 to 1s, `expo.out`, once, start `top 85%`. Never on the LCP element.
4. Kill all triggers on route change (`useLayoutEffect` cleanup + `ctx.revert()` via `gsap.context`).
5. `html { overflow-x: clip }` so horizontal motion never causes sideways scroll on mobile.

Signature effects to reproduce (all in the reference):
- Statement section: words light up one by one on scroll (scrubbed opacity .15 to 1).
- Treatments: horizontal scroll of 4 group panels pinned on desktop, swipe carousel on mobile.
- Doctor story: sticky image column with crossfading images per chapter.
- Doctor page hero: three-column image waterfall that scrolls on its own and speeds up with scroll velocity.
- Step list: progress rail fills as you scroll.
- Marquee: CSS only, paused on hover and under reduced motion.

Mobile rules: any row of more than 3 cards becomes a swipe carousel (Embla), cards 82 to 84 percent wide with the next one peeking, auto-advance 4.5s, pause on touch, focus and hidden tab, pause/play button, no movement under reduced motion.

## 7. Icons and illustrations

- UI icons: line icons, 24px grid, 1.75 stroke, `currentColor`. The reference icon set is in `resources/design-reference/defs.html` (SVG symbols). Port them to a React `Icon` component; no icon font.
- Treatment icons: the `icon` key in each treatment's frontmatter names the symbol.
- Illustrations must show skin layers, hair follicles, the face, or the clinic. Nothing botanical.

## 8. Photography

All photos are real or generated from Dr. Divya's own reference photos. Never use stock models. Use `next/image` with explicit `sizes`. Treatment hero images are 4:5 on desktop, 16:10 on mobile. Alt text is in each content file.

# Phase 2: Global shell (header, mega menu, footer, mobile bar, consent)

Before starting, confirm these paths exist and list them: `docs/01-design-system.md`, `docs/02-sitemap-and-routes.md`, `docs/09-compliance.md`, `resources/design-reference/index.html`, `resources/design-reference/footer.html`, `resources/design-reference/assets/site.css`, `resources/content/site-config.json`, `resources/images/brand/`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-2-shell`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. No arches, no card movement on hover, no hero gradient, no leaves, 17px body, 48px targets, reduced motion, no dashes, no banned words, noindex until launch.

## Build

1. **Root layout** (`app/layout.tsx`): `<html lang="en-IN">`, fonts, skip link "Skip to content", Header, `<main id="main">` (80px bottom padding below 1024px for the mobile bar), Footer, MobileBar, CookieBanner, FloatingWhatsApp (desktop only). Global JSON-LD slot (filled in Phase 7).
2. **Header** exactly as the reference (`.top` in site.css): fixed, 84px, shrinks to 68px after 40px of scroll, white glass state always on (the hero is light). Logo (plum SVG) left. Centre pill nav: Treatments (mega menu), Dr. Divya, Journal, FAQ, Contact, with the sliding white pill indicator under the hovered or active item. Right: phone link `91165 22203` and BookButton. Hides on fast scroll down and returns on scroll up (as in the reference), never while the mega menu is open.
3. **Mega menu** (Radix NavigationMenu): solid white, 16px radius, shadow from docs/01. Explicit grid `repeat(4,minmax(170px,auto)) 220px`: one column per group (eyebrow heading linking to the hub, then each treatment with its 18px icon), and a doctor card column (48px round photo `dr-divya-sahai-head`, name, "MDS, FFAC", "View profile"). Hover intent 120ms, keyboard arrows, Esc closes, focus returns to the trigger. The panel must stay inside the viewport at 1024px.
4. **Mobile menu** (below 1024px): full-screen white sheet (Radix Dialog), accordion of the 4 groups (all collapsed), then Dr. Divya, Journal, FAQ, Contact as 48px rows at 17px. Fixed footer inside the sheet with Book + Call and "Open daily, 11 am to 5 pm". Body scroll locked while open.
5. **Mobile action bar** (below 1024px, every page): fixed bottom, `--plum` at 94% with blur, top corners 16px, safe-area padding. Three buttons, 20px icon over a 13px/600 label: Book (to /contact/#book), Call (`tel:+919116522203`), WhatsApp (`waLink(page title)`). Pressed state scale .97. Hidden while any input or textarea has focus, and on /thank-you/.
6. **Footer** as `resources/design-reference/footer.html`: `--night` background, white logo, address on sensible line breaks, hours, phone, WhatsApp, obfuscated email (assembled on the client, plain text in a noscript), Get directions (GBP URL from site-config, or a Google Maps search URL until confirmed). Columns: Skin care, Injectables, Laser, Hair restoration (each treatment), Clinic (Dr. Divya Sahai, Contact, FAQ, Journal), Legal (the 7 pages). Emergency line. Bottom row: "© {year} Pristine Poliklinic. Information on this site is general and does not replace a consultation." and "Cookie settings". Mobile: link columns become accordions, contact block stays open.
7. **Cookie consent** (`lib/consent.ts` + `CookieBanner`): small card bottom-left (above the mobile bar), "Essential" always on, "Analytics" off by default. Accept, Decline, Settings. Stored in a first-party cookie for 180 days. `useSyncExternalStore` with a cached snapshot (avoid the infinite render loop). Google Analytics 4 is injected only after Accept, with Consent Mode v2 defaults denied and `ad_storage`, `ad_user_data`, `ad_personalization` always denied. Footer "Cookie settings" reopens the banner.
8. **Analytics events** (`lib/analytics.ts`, no-ops without consent): `book_click`, `call_click`, `whatsapp_click`, `directions_click`, `map_load`, `generate_lead` (with `form_type` only). Never send names, phones or health details. Strip query strings except `utm_*` from page_location.
9. **Floating WhatsApp** (desktop only, 1024px and up): 56px solid WhatsApp-green circle bottom-right, label "Chat on WhatsApp" for screen readers, appears after 600px of scroll.
10. **404 page** on brand: "This page has moved or no longer exists." Links to the 4 hubs, Dr. Divya, Contact and Journal, and a search-free list of all 17 treatments.
11. **Placeholder pages** for every route in docs/02 (H1 + "Coming in phase N") so navigation can be tested. They must be noindex.

## Acceptance

- Screenshots of the header (top and scrolled), open mega menu (1440 and 1024), mobile menu open, mobile bar, footer (desktop and mobile), cookie banner: in `qa/screens/phase-2/`.
- Playwright: keyboard navigation through the header and mega menu; Esc closes; no nested interactives; no request to googletagmanager.com before Accept; after Accept, one GA request; mobile bar hidden while an input has focus.
- axe: zero violations on the 404 and a placeholder page.

## Report
- What was built, by part; deviations and why
- Screenshots: paths above
- Tests run and results
- Remaining issues
STOP after this. Do not start Phase 3.

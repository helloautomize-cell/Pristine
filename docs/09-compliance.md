# 09. Compliance (India, medical)

These rules are enforced by tests. A build that breaks them must fail.

## 1. Law and regulation that applies

- **Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002**, and the equivalent dental council code because Dr. Divya's base degree is MDS. Only factual information: name, qualifications, registration, services, timings, address. No self-praise, comparisons, testimonials or inducements. (Check at project start whether the NMC 2023 professional conduct regulations have come into force.)
- **Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954**: no claims to cure, no promotion of medicines, no brand names.
- **Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025**: consent notice, purpose, retention, rights, grievance contact, parental consent for under-18s.
- **Consumer Protection Act, 2019** and ASCI guidelines: no misleading claims.
- Charter of Patients' Rights (MoHFW).

## 2. Always

- Emergency line in the header utility area (desktop), footer and the contact page: "Medical emergency? Call 108 or 112."
- A reviewer box and last-reviewed date on every treatment page and article.
- Side effects and "who should not have it" on every treatment page.
- "Information on this site is general and does not replace a consultation." in the footer.
- Consent checkbox unticked by default on every form; analytics only after cookie consent.
- 7 legal pages linked in the footer: Privacy Policy, Terms of Use, Medical Disclaimer, Editorial and Medical Review Policy, Patient Rights and Responsibilities, Appointment Cancellation and Refund, Accessibility Statement.

## 3. Never

| Never | Notes |
|---|---|
| Words: best, No. 1, number one, leading, world-class, guaranteed, guarantee, permanent, cure, painless, 100%, miracle, instant results | Also in alt text, meta, JSON-LD, file names and URLs |
| Testimonials, review quotes, star ratings, review widgets, "patients served" counts | Google reviews may exist on Google; never embed or quote them |
| Before and after photos, including "results" galleries | |
| Prices, offers, discounts, "free consultation" | Costs are given after the consultation |
| Brand names of drugs, devices or products | Botox, HydraFacial, Juvederm, Ultherapy, Q-switch brand names, and similar. Use generic names: anti-wrinkle injections, hydrating medical facial, dermal fillers, focused ultrasound |
| Titles she does not hold | Dermatologist, skin specialist, trichologist, plastic surgeon |
| `AggregateRating` or `Review` schema | |
| Patient faces without written consent | |
| Stock photos presented as the clinic | |
| Naming referral hospitals | |

## 4. Writing style rules (content and UI)

- No em dash or en dash characters anywhere in rendered HTML, JSON-LD, llms files or meta. Use commas, full stops, colons or "to".
- AI-tone blacklist: delve, navigate (as a metaphor), embark, realm, tapestry, testament, seamless, comprehensive, holistic, robust, leverage, empower, elevate, unlock, tailored, cutting-edge, state-of-the-art, game-changer, peace of mind, rest assured, one-stop, "it's important to note", "in today's fast-paced world", "look no further", "not just ... but ...". No sentence starting with Furthermore, Moreover or Additionally. No exclamation marks or emojis. Sentence case headings.
- Indian English spelling (minimise, colour, programme), Indian number style for phones (91165 22203).

## 5. Automated checks (Phase 9, `npm run launch-check`)

Crawl every route of the production build and fail on:
1. `—` or `–` anywhere in the HTML or JSON-LD.
2. Any banned word above (case-insensitive, word boundaries, also inside `alt`, `title`, `meta`).
3. Any `[CONFIRM` left in output.
4. `AggregateRating`, `Review`, `offers` in JSON-LD.
5. Any page missing: H1, canonical, meta description, reviewer box (treatment and article pages), emergency line (contact and footer).
6. Any form checkbox with `checked` by default.
7. Any request to google-analytics.com, googletagmanager.com, maps or youtube before consent or click (Playwright network log).

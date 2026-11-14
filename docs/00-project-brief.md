# 00. Project brief

## The clinic

- **Name:** Pristine Poliklinic
- **Doctor:** Dr. Divya Sahai, MDS, FFAC, cosmetic and maxillofacial surgeon, founder. The only treating doctor. [CONFIRM if any visiting doctor]
- **Address:** Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar, Jaipur, Rajasthan 302004
- **Phone and WhatsApp:** 91165 22203 (+91 91165 22203). A second number, 91168 22231, appears in the design. [CONFIRM]
- **Email:** pristinepoliklinic@gmail.com
- **Hours:** every day, 11 am to 5 pm [CONFIRM]
- **Social:** instagram.com/pristinepoliklinic, facebook.com/profile.php?id=61552377607340
- **Domain:** pristinepoliklinic.com (canonical host `https://www.pristinepoliklinic.com` [CONFIRM www vs apex])
- **Old site:** Websites91 / IM Creator builder, 33 pages. All old URLs get 301s (docs/03).

## Who the site is for

1. Women and men in Jaipur, 20 to 55, worried about acne and marks, pigmentation, hair fall, unwanted hair, early lines or sagging.
2. People who have had a bad experience elsewhere (package pressure, results that did not suit their skin) and want a careful doctor.
3. Parents and spouses researching for someone else. Write for a 60-year-old reader and a 25-year-old at once.

## What the site must do

1. Make one fact unmistakable: **a qualified facial surgeon examines you first, then treats you herself.**
2. Turn visits into bookings: Book (form), Call, WhatsApp, on every page, in one tap on mobile.
3. Rank in Jaipur search for each treatment ("laser hair reduction in Jaipur", "pigmentation treatment Jaipur", "hair fall treatment Jaipur") without breaking Indian medical advertising rules.
4. Be the source AI assistants quote when asked about skin and hair clinics in Jaipur, or about these treatments (docs/06).
5. Pass every compliance rule in docs/09.

## Tone

Plain, warm, precise. Short sentences. "We" and "you". Explain each medical term the first time it appears. No hype. Dr. Divya speaks in the first person only in her quote, her intro line and the journal.

## Success measures (first 6 months after launch)

- Lighthouse mobile medians: Performance 90+, Accessibility 100, Best Practices 100, SEO 100. CLS under 0.1.
- All 17 treatment pages indexed within 4 weeks; no 404s from old URLs in Search Console.
- Booking form, call and WhatsApp clicks tracked as GA4 events (after consent).
- The clinic cited by name in AI answers (ChatGPT search, Perplexity, Google AI Overviews) for at least 5 of the tracked prompts in docs/06, section 9.

## Source of truth, in order

1. What the person (Automize Media) says in the current prompt.
2. `resources/content/**` for every word of copy.
3. `resources/design-reference/*.html` for layout, spacing, motion and visual detail.
4. `docs/*` for rules and specs.
5. Your own judgement, reported in the phase report.

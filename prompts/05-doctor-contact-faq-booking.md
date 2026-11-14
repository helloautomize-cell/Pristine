# Phase 5: Doctor profile, contact and booking form, FAQ, thank-you

Before starting, confirm these paths exist and list them: `resources/content/doctors/dr-divya-sahai.md`, `resources/content/faq.md`, `resources/content/site-config.json`, `resources/design-reference/about.html`, `resources/design-reference/contact.html`, `resources/design-reference/faq.html`, `resources/images/doctor/`, `resources/images/clinic/`, `docs/09-compliance.md`. If any is missing, STOP and tell me. Do not substitute another file.

Branch: `phase-5-doctor-contact`. Deploy a preview. Do not merge to main until I approve.

Non-negotiables: everything in `prompts/00-devin-session-rules.md`. No arches, no card movement on hover, no leaves, reduced motion, no dashes, no banned words, noindex until launch. Never call Dr. Divya a dermatologist, skin specialist, trichologist or plastic surgeon.

## 1. `/dr-divya-sahai/`

Match `resources/design-reference/about.html` section by section:
- Waterfall hero: three columns of clinic and doctor photos that scroll on their own (GSAP ticker) and speed up with scroll velocity; H1, credentials, `answer` as visible text (`data-answer`), BookButton. Under reduced motion the columns are still.
- Intro line with word light-up.
- Facts bento (`facts`), a quote tile, no tilt.
- Her story: sticky image wipe with 3 chapters.
- Three habits (stacking cards on scroll).
- Credentials timeline (`timeline`).
- Promise list (`promises`).
- Where she practises: clinic mosaic (rounded rectangles only).
- CTA.

## 2. `/contact/`

Match `resources/design-reference/contact.html`: H1, info cards (address, hours, phone, WhatsApp, email), MapFacade with "Get directions", the localities line ("Patients visit from Tilak Nagar, Raja Park, Jawahar Nagar, Malviya Nagar, C-Scheme, Bapu Nagar and across Jaipur." [CONFIRM]), EmergencyNote, and the booking form at `#book`.

### Booking form (Server Action + Resend, no database)

Fields:
- Full name (required, 2 to 80 characters)
- Mobile (required): accept spaces, +91 or 0 prefix; normalise to `+91` followed by 10 digits starting 6 to 9
- Age (required, number) + unit select (Years / Months)
- Concern (required select): the 17 treatments grouped, plus "Not sure, I would like advice"
- Preferred date (optional): today to +60 days
- Preferred time: Morning (11 am to 1 pm), Afternoon (1 pm to 3 pm), Late afternoon (3 pm to 5 pm) [CONFIRM]
- City (optional)
- Under-18 checkbox: when ticked, or when age is under 18 years, require Guardian name and a guardian consent checkbox ("I am the parent or guardian and I consent to this booking request.")
- Consent checkbox (required, **unticked**): "I agree that Pristine Poliklinic may use these details to contact me about my appointment, as described in the Privacy Policy." with a link
- Line under the form: "Please do not include detailed medical information here. Dr. Divya will ask about your health at the consultation."

Spam: honeypot field, 3-second minimum fill time, Cloudflare Turnstile when keys exist.

States: inline errors plus an error summary at the top that receives focus (ARIA live); data kept on error; on failure show Call and WhatsApp buttons; on success redirect to `/thank-you/?type=appointment`. Works without JavaScript.

Email to the clinic (`BOOKING_TO_EMAIL`, from a verified clinic domain in Resend; Gmail cannot be the sender, report the DNS records needed): subject "Booking request: {name}, {concern}", a field table, `tel:` and `wa.me` links, source page, IST time, and the exact consent text shown with the time it was given. No acknowledgement email to the patient (no email field). Fire `generate_lead` with `form_type: appointment` after consent.

## 3. `/faq/`

Match `resources/design-reference/faq.html`: category filter chips (All plus 4 groups, counts), all questions as native details (all answers in the HTML, the filter only hides), a contact block, FAQPage JSON-LD in Phase 7.

## 4. `/thank-you/`

noindex, excluded from the sitemap, mobile bar hidden. "Thank you, {first name if passed in a short-lived cookie, otherwise nothing}. We will call or WhatsApp you during clinic hours to confirm a time." The submission time in IST, the phone and WhatsApp buttons, and the emergency line.

## Acceptance

- Screenshots at 390 and 1440 of all four pages beside the reference: `qa/screens/phase-5/`.
- Playwright form tests: required fields, mobile normalisation (`091165 22203`, `+91 9116522203` both valid; `5116522203` invalid), the under-18 rule, honeypot rejection, minimum fill time, success redirect, failure state keeps data, works with JavaScript disabled.
- The motion check (docs/10 section 2) on the doctor page.
- axe zero violations on all four pages.

## Report
- What was built, by part; deviations and why
- Screenshots: paths above
- Tests run and results
- DNS records the clinic must add for Resend (SPF, DKIM, DMARC; never MX)
- Remaining issues
STOP after this. Do not start Phase 6.

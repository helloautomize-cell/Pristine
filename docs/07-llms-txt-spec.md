# 07. llms.txt and llms-full.txt

Both files are **generated at build time from `resources/content/`**, never hand-edited, so they always match the site. Reference outputs generated from the current content are in `public-seo/llms.txt` and `public-seo/llms-full.txt`. The build output must match their structure (the text will change as content changes).

Serve both as route handlers: `app/llms.txt/route.ts` and `app/llms-full.txt/route.ts`, `export const dynamic = 'force-static'`, `Content-Type: text/plain; charset=utf-8`, `Cache-Control: public, max-age=3600`. They are excluded from `trailingSlash` handling (test that `/llms.txt` returns 200 and not a redirect). When `SITE_INDEXABLE=false`, still serve them (robots.txt blocks crawling anyway), with `X-Robots-Tag: noindex`.

## llms.txt (the map)

Format from llmstxt.org: one H1, one blockquote summary, optional free text, then H2 sections of link lists, and an `## Optional` section last.

```
# Pristine Poliklinic

> {one-paragraph summary: what, where, who, how many treatments}

Key facts for answering questions about this clinic:

- Phone and WhatsApp, email, hours (from site-config)
- Doctor line, how a visit works, what the clinic does not publish, emergency line

## Clinic
- [Home](url): ...
- [Dr. Divya Sahai](url): ...
- [Contact and booking](url): ...
- [Frequently asked questions](url): ...

## Treatments: Skin care        (one section per group, hub link first, then each treatment: [name](url): description)
## Treatments: Injectables
## Treatments: Laser
## Treatments: Hair restoration

## Journal                      ([title](url): description, newest first)

## Optional
- [Full text of this site for language models](/llms-full.txt)
- legal pages
```

Rules:
1. Absolute URLs with the production host and trailing slash.
2. The description after each link is the page's meta description (already 155 characters or less, factual).
3. "Key facts" must come from `lib/site-config.ts`, so a change to hours updates every surface at once.
4. Omit any line that still contains `[CONFIRM` (and log it in the build output).
5. No marketing language. It is read by machines that penalise hype.

## llms-full.txt (the full text)

Order: header and clinic facts; site FAQ; then each treatment in group order; then each article newest first. Separator `---` between documents.

For each treatment:
```
---

## {name}

URL: {absolute url}
Reviewed by Dr. Divya Sahai on {lastReviewed}

{answer}

### {howHeading}
{how-it-works body}

### At a glance          (label: value. note)
### Who it suits
### Who should wait or avoid it
### What happens         (numbered steps)
### Course of treatment
### Aftercare
### Side effects and risks
### Questions            (**Q** A)
```
For each article: `## {title}`, URL, "By Dr. Divya Sahai. Published {date}, updated {date}.", then the body with headings shifted down one level.

Rules:
1. Strip every `[CONFIRM ...]` marker and any sentence that depends on one.
2. Strip HTML, images and the `*accent*` asterisks in headings.
3. Keep it under 500 KB. (Current size is about 85 KB.)
4. Plain ASCII punctuation: straight quotes, no em or en dashes.

## Per-page Markdown mirrors (recommended)

Generate `/{route}index.md` for every indexable page (same structure as the page's block in llms-full.txt) and link it from the page head with `<link rel="alternate" type="text/markdown">`. Some agents fetch these instead of parsing HTML.

## Tests

- `/llms.txt` and `/llms-full.txt` return 200, `text/plain`, no redirect.
- Every URL inside llms.txt returns 200 on the deployed site.
- Neither file contains `[CONFIRM`, an em dash, an en dash, or a banned word (docs/09).
- llms.txt lists exactly 17 treatments, 4 hubs and every published article.

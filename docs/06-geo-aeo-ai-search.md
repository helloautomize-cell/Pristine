# 06. GEO, AEO and AI search

**Goal:** when someone asks Google, ChatGPT, Perplexity, Gemini, Copilot or Claude about skin, hair or aesthetic treatment in Jaipur, or about Dr. Divya Sahai, the answer quotes this site and names Pristine Poliklinic correctly.

- **AEO** (answer engine optimisation) = being the extracted answer: featured snippets, People Also Ask, AI Overviews, voice.
- **GEO** (generative engine optimisation) = being retrieved and cited by LLM assistants that search the web before answering.

Both reward the same things: a page that can be found, a passage that answers the question on its own, facts stated the same way everywhere, and clear signs of who is responsible for the content.

## 1. How assistants find and choose sources

1. **Retrieval.** Each assistant searches an index first, then reads a few pages. Google AI Overviews and Gemini use Google's index. Copilot uses Bing. ChatGPT search uses its own crawler (OAI-SearchBot) plus partner search data, which includes Bing. Perplexity uses PerplexityBot and other indexes. Claude's web search uses a third-party search index. **So the site must be indexed in Google and Bing, crawlable by each AI crawler, and listed in Bing Webmaster Tools with IndexNow.** A page that is not in the index cannot be cited.
2. **Passage selection.** The model reads chunks (roughly one H2 section) and picks the passages that answer the question most directly and specifically. Pages win when a section makes sense **on its own**, starts with the answer, and names its subject.
3. **Trust.** Health is YMYL. Models and ranking systems prefer pages with a named qualified author or reviewer, a review date, a physical clinic with consistent details, and no hype.
4. **Consistency.** If the site, Google Business Profile, Practo and Justdial show the same name, address, phone, hours and credentials, the entity is resolved with confidence and cited by name. Conflicting details lead to vague answers or to a competitor being named.

## 2. Writing rules for every page (already applied in the content; keep them when editing)

1. **Answer first.** The first 40 to 80 words under the H1 answer the page's main question completely: what it is, who it is for, what happens at Pristine, and one concrete fact (sessions, time, downtime). This is the `answer` field. Render it as the first paragraph with `data-answer` so `speakable` can point to it.
2. **Name the subject in each section.** Write "Laser hair reduction usually needs 6 to 8 sessions", not "It usually needs...". Each H2 section must stand alone if quoted.
3. **Question-shaped H2s and FAQs** that match how people ask: "How many sessions are needed?", "Is it safe for Indian skin?", "What does it cost?" FAQ answers 40 to 80 words, first sentence is the direct answer.
4. **Specific, checkable facts:** numbers, ranges and time frames ("results start in 3 to 7 days", "45 to 60 minutes"). Never vague superlatives.
5. **At-a-glance tables and lists** (Sessions, Session time, Results, Downtime). Models lift these verbatim.
6. **Definitions** the first time a term appears ("Melasma is a pattern of brown patches, often linked to hormones and sun").
7. **Local anchor in natural places:** "at Pristine Poliklinic, Tilak Nagar, Jaipur" once in the answer block and once in the CTA, not in every paragraph.
8. **Reviewer and dates visible:** "Medically reviewed by Dr. Divya Sahai, MDS, FFAC. Last reviewed 12 November 2026." Articles show "Published" and "Updated".
9. **Honest limits.** Who should not have the treatment, side effects, what it cannot do. Assistants favour balanced sources for health questions.
10. **No dashes, no AI-tone words** (docs/09 section 4). They are a signal of low-effort content.

## 3. Local language: "also called"

Many Jaipur patients search in Hindi or Hinglish. Add one visible line under the treatment H1 or in the first FAQ, and the same terms as `alternateName` on the MedicalCondition / MedicalProcedure node. [CONFIRM wording with Dr. Divya]

| Page | Also called (visible text) |
|---|---|
| acne-scar-reduction | muhase (मुंहासे), muhason ke daag |
| pigmentation-melasma, laser-pigmentation-reduction | jhaiyan (झाइयां), chehre par daag |
| advanced-hair-regrowth, prp-gfc-therapy | baal jhadna (बाल झड़ना), hair fall |
| laser-hair-reduction | anchahe baal hatana (अनचाहे बाल) |
| dark-circles-reduction | aankhon ke neeche kale ghere (काले घेरे) |
| anti-wrinkle-injections, anti-aging-facial | jhurriyan (झुर्रियां) |
| laser-tattoo-removal | tattoo hatana |

Render the Devanagari with Noto Sans Devanagari (load only on pages that use it, `preload: false`).

## 4. Machine-readable layer

| File | Purpose | Spec |
|---|---|---|
| `/llms.txt` | A curated map of the site for LLMs (llmstxt.org format) | docs/07 |
| `/llms-full.txt` | The full public text of the site in one Markdown file | docs/07 |
| `/{path}/index.md` | Clean Markdown of each page (optional but recommended) | Same content as the HTML, frontmatter removed, generated at build. Add `<link rel="alternate" type="text/markdown" href="index.md">` |
| JSON-LD `@graph` | Entities and relations | docs/05 |
| `robots.txt` | Lets search and AI crawlers in | `public-seo/robots.launch.txt` |
| `sitemap.xml` | Every URL with true `lastModified` | docs/04 |
| IndexNow | Pushes changed URLs to Bing, Yandex, Seznam, Naver (Bing feeds Copilot and ChatGPT search) | Section 6 |

**Everything an assistant needs must be in the initial HTML.** FAQ answers, tab panels, carousel slides and accordion content are server-rendered and present in `curl` output. Hidden by CSS is fine; injected by JS is not.

## 5. AI crawler policy

At launch, allow all of: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, Claude-SearchBot, Claude-User, ClaudeBot, PerplexityBot, Perplexity-User, Google-Extended, Applebot, Applebot-Extended, DuckAssistBot, meta-externalagent, Amazonbot. The ready file is `public-seo/robots.launch.txt`.

Why allow the training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended) as well: a small clinic gains from being known to the models themselves, and the content is public patient information. If the clinic later wants to opt out of training only, remove those four and keep the search and user agents.

Also check Vercel's firewall and any bot protection: **do not block these user agents at the edge.** Verify with `curl -A "OAI-SearchBot" -I https://www.pristinepoliklinic.com/` returning 200 after launch.

## 6. IndexNow

- Generate a key once (`openssl rand -hex 16`), serve it at `/{key}.txt`, keep it in `INDEXNOW_KEY`.
- After each production deploy (Vercel deploy hook or a `postbuild` step that runs only when `VERCEL_ENV=production` and `SITE_INDEXABLE=true`), POST the changed URLs (diff of sitemap `lastModified` since the last deploy, or all URLs on first launch) to `https://api.indexnow.org/indexnow`.
- Log the response code. 200 or 202 is success.

## 7. Entity consistency

`docs/08-entity-facts.md` holds the exact strings. Use them on the site (from `lib/site-config.ts`), and give the same sheet to whoever manages Google Business Profile, Practo, Justdial, Facebook and Instagram. Any difference (for example "Tilak Nagar" vs "Tilaknagar", or a different phone) must be fixed at the source, not on the site.

Off-site actions that move AI visibility the most (list them in the launch report for the client; Devin does not do these):
1. Claim and complete Google Business Profile: category, hours, services list matching the 17 treatments, photos of the real clinic, the website link with UTM. Answer the Q&A section with the same answers as the FAQ.
2. Create or claim Practo and Justdial listings with identical NAP and the doctor's qualifications.
3. Instagram bio: the same one-line description and the website link.
4. Genuine reviews on Google are fine on Google; do not offer incentives, and do not copy them onto the website (docs/09).

## 8. Freshness

- `lastReviewed` changes only when Dr. Divya actually reviews a page; the visible date and `dateModified` follow it.
- Review every treatment page every 6 months; add 2 doctor-reviewed journal posts a month (topic list in section 10).
- llms.txt, llms-full.txt and the sitemap regenerate on every build, so they never go stale.

## 9. Measuring AI visibility (monthly)

Run these prompts in ChatGPT (search on), Perplexity, Gemini, Copilot and Google (AI Overview) from an Indian location, logged out where possible. Record: is Pristine named, is the site linked, is any fact wrong. Keep the log in a sheet.

1. skin clinic in Tilak Nagar Jaipur
2. good skin doctor in Jaipur for pigmentation
3. laser hair reduction in Jaipur, how many sessions and cost
4. hair fall treatment in Jaipur, PRP or GFC
5. who is Dr. Divya Sahai Jaipur
6. Pristine Poliklinic Jaipur timings and address
7. melasma treatment Jaipur doctor
8. anti-wrinkle injections Jaipur, what to expect
9. HIFU skin tightening Jaipur
10. dermal fillers Jaipur, facial surgeon
11. acne scar treatment Jaipur
12. how to choose a skin clinic in Jaipur
13. laser tattoo removal Jaipur
14. medical facial vs salon facial
15. jhaiyan ka ilaj Jaipur

Search Console: filter queries containing "jaipur" and the treatment names; watch impressions for question queries ("how many", "is it safe", "cost").

## 10. Journal topics for the next 12 months (doctor-reviewed, answer-first)

Melasma in pregnancy and after; sunscreen for Indian skin, how much and how often; PCOS and hair fall; iron and ferritin, what the numbers mean for hair; laser hair reduction in summer; chemical peel types explained; dark circles, which type do you have; under-eye fillers, who should avoid them; acne in your 30s; HIFU vs thread lift; wedding skin plan, 3 months out; tattoo removal, how many sessions and why; scalp care for dandruff vs hair fall; retinoids for beginners; what a patch test tells you; how to read a skin clinic estimate; hair fall after dengue or fever; men's skin care basics; myths about laser and skin cancer; aftercare after a peel in Jaipur heat.

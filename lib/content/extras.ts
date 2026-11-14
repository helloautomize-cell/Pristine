/**
 * Approved per-page copy that lives in the design reference but not in the
 * content frontmatter: hero figure captions, the serif accent inside each
 * howHeading, the "also called" Hindi/Hinglish line (docs/06 section 3),
 * the treatment-to-journal map, and copy for /treatments/.
 * Sources: resources/design-reference/*.html, docs/06-geo-aeo-ai-search.md,
 * resources/content/pages/home.md section 8.
 */

/** figcaption inside the .sfig hero photo, per slug. */
export const SFIG_CAPTIONS: Record<string, [string, string]> = {
  "acne-scar-reduction": ["Two stages", "Control the acne, then treat the marks"],
  "advanced-hair-regrowth": ["Cause, then combination", "Reviewed every few months"],
  "anti-aging-facial": ["For skin in its 30s and beyond", "Hydration, gentle renewal and support"],
  "anti-wrinkle-injections": ["Softer lines", "Expression stays"],
  "chemical-peels": ["Strength chosen for your skin", "Light peels need little or no downtime"],
  "dark-circles-reduction": ["Three common causes", "Each has a different treatment"],
  "dermal-fillers": ["Placed by a facial surgeon", "Small amounts, reviewed at two weeks"],
  "hifu-skin-tightening": ["No cuts, no needles", "Changes build over 2 to 3 months"],
  "hydrating-medical-facial": ["In one sitting", "Cleanse, exfoliate, hydrate, protect"],
  "large-pores-minimisation": ["Refine, not erase", "Pores are part of healthy skin"],
  "laser-hair-reduction": ["At Pristine", "Skin is cleaned and gel applied first"],
  "laser-pigmentation-reduction": ["Careful settings", "Gentle passes over several sessions"],
  "laser-tattoo-removal": ["Fades over sessions", "Colour and depth decide how many"],
  "non-surgical-facelift": ["A plan, not a product", "Combines methods for a natural lift"],
  "pigmentation-melasma": ["Cause first", "Then a plan that you can keep up"],
  "prp-gfc-therapy": ["From your own blood", "Prepared and placed the same day"],
  "skin-rejuvenation": ["A planned course", "Combines treatments where it helps"],
};

/** The trailing words of howHeading that render in Instrument Serif italic. */
export const HOW_ACCENT: Record<string, string> = {
  "acne-scar-reduction": "repair the marks",
  "advanced-hair-regrowth": "a combined plan",
  "anti-aging-facial": "slowing down",
  "anti-wrinkle-injections": "soften the line",
  "chemical-peels": "on schedule",
  "dark-circles-reduction": "looks dark",
  "dermal-fillers": "it was lost",
  "hifu-skin-tightening": "below the skin",
  "hydrating-medical-facial": "a diagnosis",
  "large-pores-minimisation": "look larger",
  "laser-hair-reduction": "the root",
  "laser-pigmentation-reduction": "pigment",
  "laser-tattoo-removal": "let the body clear it",
  "non-surgical-facelift": "support",
  "pigmentation-melasma": "different causes",
  "prp-gfc-therapy": "concentrated",
  "skin-rejuvenation": "one direction",
};

/**
 * "Also called" terms (docs/06 section 3). `d` is Devanagari, rendered in
 * Noto Sans Devanagari via .hi; `t` is the romanised/English form.
 */
export const ALSO_CALLED: Record<string, { t: string; d?: string }[]> = {
  "acne-scar-reduction": [{ t: "muhase", d: "मुंहासे" }, { t: "muhason ke daag" }],
  "pigmentation-melasma": [{ t: "jhaiyan", d: "झाइयां" }, { t: "chehre par daag" }],
  "laser-pigmentation-reduction": [{ t: "jhaiyan", d: "झाइयां" }, { t: "chehre par daag" }],
  "advanced-hair-regrowth": [{ t: "baal jhadna", d: "बाल झड़ना" }, { t: "hair fall" }],
  "prp-gfc-therapy": [{ t: "baal jhadna", d: "बाल झड़ना" }, { t: "hair fall" }],
  "laser-hair-reduction": [{ t: "anchahe baal hatana", d: "अनचाहे बाल" }],
  "dark-circles-reduction": [{ t: "aankhon ke neeche kale ghere", d: "काले घेरे" }],
  "anti-wrinkle-injections": [{ t: "jhurriyan", d: "झुर्रियां" }],
  "anti-aging-facial": [{ t: "jhurriyan", d: "झुर्रियां" }],
  "laser-tattoo-removal": [{ t: "tattoo hatana" }],
};

/**
 * Journal articles whose text mentions each treatment (built from
 * resources/content/articles/*; reported in the phase report).
 */
export const RELATED_ARTICLES: Record<string, string[]> = {
  "hydrating-medical-facial": [
    "medical-facials-questions-answered",
    "ageing-well-practical-advice",
  ],
  "anti-aging-facial": [
    "ageing-well-practical-advice",
    "medical-facials-questions-answered",
  ],
  "chemical-peels": ["what-causes-pigmentation", "ageing-well-practical-advice"],
  "hifu-skin-tightening": ["ageing-well-practical-advice"],
  "skin-rejuvenation": ["ageing-well-practical-advice"],
  "acne-scar-reduction": [
    "what-causes-pigmentation",
    "medical-facials-questions-answered",
  ],
  "pigmentation-melasma": [
    "what-causes-pigmentation",
    "medical-facials-questions-answered",
  ],
  "dark-circles-reduction": ["ageing-well-practical-advice"],
  "large-pores-minimisation": [
    "medical-facials-questions-answered",
    "ageing-well-practical-advice",
  ],
  "dermal-fillers": ["ageing-well-practical-advice"],
  "non-surgical-facelift": ["ageing-well-practical-advice"],
  "anti-wrinkle-injections": [
    "anti-wrinkle-injections-before-your-first-session",
    "ageing-well-practical-advice",
  ],
  "laser-hair-reduction": ["laser-hair-reduction-packages-explained"],
  "laser-pigmentation-reduction": ["what-causes-pigmentation"],
  "laser-tattoo-removal": ["how-to-choose-a-skin-clinic-in-jaipur"],
  "prp-gfc-therapy": ["why-hair-falls-and-what-can-help"],
  "advanced-hair-regrowth": ["why-hair-falls-and-what-can-help"],
};

/**
 * The serif-italic tail of each article h1 (art-directed line split, from the
 * article design references; h1 ends with this string).
 */
export const ARTICLE_H1_ACCENT: Record<string, string> = {
  "ageing-well-practical-advice": "practical advice",
  "anti-wrinkle-injections-before-your-first-session":
    "before your first session",
  "how-to-choose-a-skin-clinic-in-jaipur": "a skin clinic",
  "laser-hair-reduction-packages-explained": "packages, explained",
  "medical-facials-questions-answered": "questions, answered",
  "what-causes-pigmentation": "pigmentation",
  "why-hair-falls-and-what-can-help": "and what can help",
};

/** Serif-italic tail of each legal h1 (privacy.html convention: short tail). */
export const LEGAL_H1_ACCENT: Record<string, string> = {
  "privacy-policy": "policy",
  "terms-of-use": "of use",
  "medical-disclaimer": "disclaimer",
  "editorial-policy": "policy",
  "patient-rights": "and responsibilities",
  "appointments-and-refunds": "and refunds",
  accessibility: "statement",
};

/**
 * The single pull-quote sentence in each article body: a standalone paragraph
 * rendered as .pull instead of a <p>.
 */
export const ARTICLE_PULL: Record<string, string> = {
  "ageing-well-practical-advice":
    "No treatment can make up for skipping sunscreen.",
  "anti-wrinkle-injections-before-your-first-session":
    "If no one asks about your health before injecting, that is a reason to pause.",
  "how-to-choose-a-skin-clinic-in-jaipur":
    "The first step should be an examination, not a sale.",
  "laser-hair-reduction-packages-explained":
    "A package should name the area, the number of sessions and the time limit in writing.",
  "medical-facials-questions-answered":
    "A facial helps skin that is cared for at home. It cannot replace sunscreen.",
  "what-causes-pigmentation":
    "Treating melasma like a sun spot, with strong laser or harsh peels, can make it darker.",
  "why-hair-falls-and-what-can-help":
    "What you see in the shower today often began two or three months ago.",
};

/**
 * Treatments an article points readers to: 2-3 picks from the treatment links
 * in the body plus the article's category.
 */
export const ARTICLE_TREATMENTS: Record<string, string[]> = {
  "why-hair-falls-and-what-can-help": [
    "prp-gfc-therapy",
    "advanced-hair-regrowth",
  ],
  "laser-hair-reduction-packages-explained": [
    "laser-hair-reduction",
    "laser-pigmentation-reduction",
    "laser-tattoo-removal",
  ],
  "medical-facials-questions-answered": [
    "hydrating-medical-facial",
    "anti-aging-facial",
  ],
  "what-causes-pigmentation": [
    "pigmentation-melasma",
    "laser-pigmentation-reduction",
    "chemical-peels",
  ],
  "anti-wrinkle-injections-before-your-first-session": [
    "anti-wrinkle-injections",
    "dermal-fillers",
  ],
  "ageing-well-practical-advice": [
    "anti-aging-facial",
    "hifu-skin-tightening",
    "anti-wrinkle-injections",
  ],
  "how-to-choose-a-skin-clinic-in-jaipur": [
    "hydrating-medical-facial",
    "laser-hair-reduction",
    "prp-gfc-therapy",
  ],
};

/** First-visit steps on hub pages (home.md section 8). */
export const FIRST_VISIT: { title: string; text: string }[] = [
  {
    title: "Book",
    text: "Call, WhatsApp or send the form. We confirm a time that suits you.",
  },
  {
    title: "Arrive and talk",
    text: "Bring any creams or medicines you use. Tell Dr. Divya what bothers you and what you have tried.",
  },
  {
    title: "Examination",
    text: "She looks closely at your skin or scalp and asks about health, sleep, diet and routine.",
  },
  {
    title: "Your plan",
    text: "What she sees, the options that make sense, how many visits they usually take and the cost.",
  },
  {
    title: "Treatment, if you choose",
    text: "Some treatments can start the same day. Others need a patch test or skin preparation first.",
  },
  {
    title: "Follow-up",
    text: "We check how your skin or hair responds and adjust. Message us on WhatsApp between visits.",
  },
];

/** Concern rows on /treatments/ (dark section, photo follows the cursor). */
export const CONCERN_ROWS: {
  n: string;
  title: string;
  text: string;
  often: string;
  slug: string;
  img: string;
}[] = [
  {
    n: "01",
    title: "Acne and marks",
    text: "Breakouts, red or dark marks, and pitted scars.",
    often: "Acne and scar reduction",
    slug: "acne-scar-reduction",
    img: "/images/treatments/tx-acne-scar-reduction.jpg",
  },
  {
    n: "02",
    title: "Patches and uneven tone",
    text: "Melasma, sun spots, tanning that does not fade.",
    often: "Pigmentation and melasma",
    slug: "pigmentation-melasma",
    img: "/images/treatments/tx-pigmentation-melasma.jpg",
  },
  {
    n: "03",
    title: "Unwanted hair",
    text: "Face, underarms, arms, legs, back or bikini line.",
    often: "Laser hair reduction",
    slug: "laser-hair-reduction",
    img: "/images/treatments/laser-hair-reduction-arm.jpg",
  },
  {
    n: "04",
    title: "Hair fall and thinning",
    text: "Shedding, a widening part, or a thinning crown.",
    often: "PRP and GFC therapy",
    slug: "prp-gfc-therapy",
    img: "/images/treatments/hair-dermaroller.jpg",
  },
  {
    n: "05",
    title: "Lines and wrinkles",
    text: "Forehead, frown and crow's feet lines.",
    often: "Anti-wrinkle injections",
    slug: "anti-wrinkle-injections",
    img: "/images/treatments/tx-anti-wrinkle-injections.jpg",
  },
  {
    n: "06",
    title: "Loose skin and jawline",
    text: "Softening jawline, early jowls, neck laxity.",
    often: "HIFU skin tightening",
    slug: "hifu-skin-tightening",
    img: "/images/treatments/tx-hifu-skin-tightening.jpg",
  },
  {
    n: "07",
    title: "Tired eyes",
    text: "Dark circles, hollows and fine lines under the eyes.",
    often: "Dark circles reduction",
    slug: "dark-circles-reduction",
    img: "/images/treatments/tx-dark-circles-reduction.jpg",
  },
  {
    n: "08",
    title: "A tattoo you regret",
    text: "Single colour or multicolour tattoos.",
    often: "Laser tattoo removal",
    slug: "laser-tattoo-removal",
    img: "/images/treatments/tx-laser-tattoo-removal.jpg",
  },
];

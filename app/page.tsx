import type { CSSProperties } from "react";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getArticles, getFaq, getHome, getTreatments } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { homeGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig, directionsUrl } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";
import { Icon } from "@/components/icons/Icon";
import { Faq } from "@/components/Faq";
import { ConfirmText } from "@/components/ConfirmChip";
import { MapFacade } from "@/components/MapFacade";
import { Magnetic } from "@/components/Magnetic";
import { LiveStatus } from "@/components/home/LiveStatus";
import { IstClock } from "@/components/home/IstClock";
import { HeroFx } from "@/components/home/HeroFx";
import { HomeFx } from "@/components/home/HomeFx";
import { CtaCanvas } from "@/components/home/CtaCanvas";
import { TLink } from "@/components/home/TLink";
import { LOUPE_INNER } from "@/components/home/loupe-inner";

export function generateMetadata(): Metadata {
  const h = getHome().data;
  return buildMetadata({ path: "/", title: h.title, description: h.description });
}

/* ---------- helpers ---------- */

/** Splits text into .w spans for the scroll light-up (all visible without JS). */
function Words({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\s+$/.test(p) ? (
          <Fragment key={i}>{p}</Fragment>
        ) : (
          <span key={i} className="w">
            {p}
          </span>
        ),
      )}
    </>
  );
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
function fmtDate(d: string): string {
  if (d.startsWith("[CONFIRM")) return "Date to be confirmed [CONFIRM]";
  const [y, m, dd] = d.split("-");
  return `${+dd} ${MONTHS[+m - 1]} ${y}`;
}

/* ---------- section data (approved copy: home.md + reference) ---------- */

const SLATS: { h: number; c: string; label?: string }[] = [
  { h: 44, c: "#EADFF4", label: "Skin" },
  { h: 62, c: "#DCCFEE", label: "Injectables" },
  { h: 82, c: "#CDBDE6" },
  { h: 100, c: "#BBA7DC" },
  { h: 86, c: "#CDBDE6" },
  { h: 66, c: "#DCCFEE", label: "Laser" },
  { h: 48, c: "#EADFF4", label: "Hair" },
];

const MQ = [
  "Examination before treatment",
  "A written plan and cost",
  "Treatments by the doctor",
  "Open all 7 days",
  "Tilak Nagar, Jaipur",
  "17 treatments, skin to hair",
];

const GROUPS = [
  {
    slug: "skin-care",
    pc: "rgba(185,166,232,.45)",
    h: (
      <>
        Skin <span className="serif">care</span>
      </>
    ),
    tagline:
      "Acne, pigmentation, dullness and early lines, treated in steps that respect your skin.",
    img: "/images/treatments/carbon-peel-laser.jpg",
    alt: "A laser treatment on the face at Pristine",
  },
  {
    slug: "injectables",
    pc: "rgba(231,184,200,.4)",
    h: (
      <>
        Injectables <span className="serif">and lift</span>
      </>
    ),
    tagline:
      "Small, precise treatments for lines, lost volume and lift, planned around the structure of your face.",
    img: "/images/treatments/injectable-prep.jpg",
    alt: "Dr. Divya preparing an injectable treatment",
  },
  {
    slug: "laser",
    pc: "rgba(136,121,176,.5)",
    h: (
      <>
        Laser <span className="serif">treatments</span>
      </>
    ),
    tagline:
      "Settings chosen for Indian skin types, after a skin check. Results build over a course of sessions.",
    img: "/images/treatments/laser-hair-reduction-arm.jpg",
    alt: "Dr. Divya preparing a patient's arm for laser hair reduction",
  },
  {
    slug: "hair-restoration",
    pc: "rgba(244,225,236,.35)",
    h: (
      <>
        Hair <span className="serif">restoration</span>
      </>
    ),
    tagline:
      "For hair fall and thinning, starting with the cause, which is often inside the body.",
    img: "/images/treatments/hair-dermaroller.jpg",
    alt: "Dr. Divya treating a patient's scalp at Pristine",
  },
] as const;

const CONCERNS: [string, string][] = [
  ["Acne and marks", "acne-scar-reduction"],
  ["Pigmentation", "pigmentation-melasma"],
  ["Hair fall", "advanced-hair-regrowth"],
  ["Unwanted hair", "laser-hair-reduction"],
  ["Lines and wrinkles", "anti-wrinkle-injections"],
  ["Dull skin", "skin-rejuvenation"],
  ["Dark circles", "dark-circles-reduction"],
  ["Open pores", "large-pores-minimisation"],
  ["Sagging skin", "hifu-skin-tightening"],
];

const CLINIC: [string, string, string, boolean][] = [
  ["/images/clinic/reception.jpg", "Reception desk", "Reception", false],
  [
    "/images/clinic/storefront-sign.jpg",
    "Pristine Poliklinic entrance and signboard",
    "The entrance, Gate 2",
    true,
  ],
  [
    "/images/clinic/waiting-area.jpg",
    "Waiting area outside the doctor's cabin",
    "Waiting area",
    false,
  ],
  [
    "/images/clinic/building-street.jpg",
    "The clinic building on Bhagat Singh Marg",
    "On Bhagat Singh Marg",
    false,
  ],
  [
    "/images/treatments/hair-microneedling-chair.jpg",
    "Dr. Divya giving a scalp treatment at Pristine",
    "Treatment room",
    false,
  ],
  [
    "/images/clinic/storefront-street.jpg",
    "The clinic gate from the street",
    "From the street",
    false,
  ],
];

const DR_MEDIA: [string, string][] = [
  ["/images/doctor/dr-divya-sahai-desk.jpg", "Dr. Divya Sahai at her desk"],
  [
    "/images/treatments/injectable-prep.jpg",
    "Dr. Divya preparing an injectable treatment",
  ],
  [
    "/images/treatments/carbon-peel-laser.jpg",
    "Dr. Divya giving a laser treatment",
  ],
];

const JOURNEY: { n: string; t: string; p: string; icon: React.ReactNode }[] = [
  {
    n: "01",
    t: "Book",
    p: "Call, WhatsApp or send the form. We confirm a time that suits you.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <rect x="8" y="12" width="40" height="36" rx="7" />
        <path d="M8 22h40M18 6v10M38 6v10" />
        <path d="M19 35l6 6 12-12" />
      </svg>
    ),
  },
  {
    n: "02",
    t: "Arrive and talk",
    p: "Bring any creams or medicines you use. Tell Dr. Divya what bothers you and what you have tried.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <path d="M8 14h28a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H22l-8 7v-7H8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" />
        <path d="M46 24h4a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-3v6l-7-6h-8" />
        <path d="M14 25h18M14 31h11" />
      </svg>
    ),
  },
  {
    n: "03",
    t: "Examination",
    p: "She looks closely at your skin or scalp and asks about health, sleep, diet and routine.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="24" cy="24" r="14" />
        <path d="M34 34l14 14" />
        <circle cx="20" cy="21" r="1.6" />
        <circle cx="27" cy="19" r="1.2" />
        <circle cx="26" cy="27" r="2" />
        <path d="M16 29q4 3 8 1" />
      </svg>
    ),
  },
  {
    n: "04",
    t: "Your plan",
    p: "What she sees, the options that make sense, how many visits they usually take and the cost.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <rect x="12" y="8" width="32" height="44" rx="5" />
        <path d="M22 8v-2h12v2" />
        <path d="M19 22h18M19 30h18M19 38h11" />
        <path d="M38 40l3 3 6-7" />
      </svg>
    ),
  },
  {
    n: "05",
    t: "Treatment, if you choose",
    p: "Some treatments can start the same day. Others need a patch test or skin preparation first.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <path d="M28 6l3.5 10L42 19.5 31.5 23 28 33l-3.5-10L14 19.5 24.5 16z" />
        <path d="M14 40l10-10M10 50l8-4 6 6-4 8-6-2z" />
        <path d="M44 36l2 5 5 2-5 2-2-5-5-2 5-2z" />
      </svg>
    ),
  },
  {
    n: "06",
    t: "Follow-up",
    p: "We check how your skin or hair responds and adjust. Message us on WhatsApp between visits.",
    icon: (
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <path d="M50 30a20 20 0 1 1-6-14" />
        <path d="M45 8l-1 9-9-1" />
        <path d="M20 30l6 6 11-12" />
      </svg>
    ),
  },
];

/* ---------- page ---------- */

export default function Home() {
  const home = getHome().data;
  const treatments = getTreatments();
  const posts = getArticles().slice(0, 3);
  const faq5 = getFaq().data.groups[0].items.slice(0, 5);
  const wa = waLink(home.title);
  const tel = `tel:${siteConfig.phone.e164}`;

  return (
    <>
      {/* 1 · Hero A "Skyline" */}
      <section className="heroA" aria-labelledby="h1">
        <div className="a-stage" aria-hidden="true">
          {SLATS.map((s, i) => (
            <div
              key={i}
              className="slat"
              style={
                { "--h": `${s.h}%`, "--c": s.c } as CSSProperties
              }
            >
              {s.label ? <span>{s.label}</span> : null}
            </div>
          ))}
        </div>
        <p className="a-eye">Pristine Poliklinic · Tilak Nagar, Jaipur</p>
        <h1 className="a-h" id="h1">
          <span className="ln">
            <span>Skin, hair</span>
          </span>
          <span className="ln">
            <span>and face,</span>
          </span>
          <span className="ln">
            <span className="serif">thoughtfully.</span>
          </span>
        </h1>
        <Image
          className="a-doc"
          src="/images/doctor/dr-divya-sahai-standing-cutout.png"
          alt="Dr. Divya Sahai, cosmetic and maxillofacial surgeon and founder of Pristine Poliklinic"
          width={628}
          height={1319}
          priority
          fetchPriority="high"
          sizes="(max-width: 860px) 80vw, 40vw"
        />
        <div className="a-info">
          <LiveStatus variant="hero" />
          <h2 className="a-name">Dr. Divya Sahai</h2>
          <p className="a-cr">MDS, FFAC · Cosmetic and maxillofacial surgeon</p>
          <p className="a-sub">
            She examines your skin or scalp first, explains what she sees in
            plain words, and suggests only what you need.
          </p>
          <div className="a-cta">
            <Magnetic>
              <TLink href="/contact/#book" event="book" className="btn btn-plum">
                Book a consultation
                <span className="ar">
                  <Icon name="ar" size={18} />
                </span>
              </TLink>
            </Magnetic>
            <TLink href={tel} event="call" className="a-tel">
              <Icon name="ph" size={18} />
              {siteConfig.phone.display}
            </TLink>
          </div>
        </div>
        <div className="a-bar" aria-hidden="true">
          <div className="a-mq">
            {[...MQ, ...MQ].map((m, i) => (
              <Fragment key={i}>
                <span>{m}</span>
                <b>/</b>
              </Fragment>
            ))}
          </div>
        </div>
        <HeroFx />
      </section>

      <div className="emg-strip">
        Medical emergency? <b>Call 108 or 112.</b>
      </div>

      <HomeFx>
        {/* 2 · Statement */}
        <section className="statement" aria-labelledby="say">
          <div className="wrap">
            <div className="kicker">
              <i />The Pristine way
            </div>
            <div className="wlight" id="stmt">
              <p className="say" id="say">
                <Words text="Nothing here starts with a machine. It starts with a doctor looking closely at your skin, asking what changed, and telling you honestly what will help." />{" "}
                <span className="serif">
                  <Words text="Then, and only then, a plan." />
                </span>
              </p>
              <p className="answer-p" data-answer="">
                {home.answer}
              </p>
            </div>
          </div>
          <svg
            className="st-art"
            id="loupe"
            viewBox="0 0 360 380"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: LOUPE_INNER }}
          />
        </section>

        {/* 3 · Why Pristine bento */}
        <section className="why" id="why" aria-labelledby="why-h">
          <div className="wrap">
            <div className="head">
              <h2 className="h2" id="why-h">
                Small clinic. <span className="serif">Serious care.</span>
              </h2>
              <p>
                Pristine is built around one idea: you should understand your
                skin before anyone touches it.
              </p>
            </div>
            <div className="bento">
              <article className="bx b8">
                <span className="tag">Doctor-led</span>
                <h3>
                  Every plan is made by a{" "}
                  <span className="serif" style={{ color: "var(--plum)" }}>
                    doctor
                  </span>
                  , after she has examined you.
                </h3>
              </article>
              <article className="bx b1">
                <h3>Checking below the surface.</h3>
                <p style={{ maxWidth: "44ch" }}>
                  Acne, pigmentation and hair fall often begin below the
                  surface. Dr. Divya looks there first.
                </p>
                <svg className="layers" viewBox="0 0 600 260" aria-hidden="true">
                  <path
                    d="M0 70 C 100 50 200 90 300 66 C 400 44 500 84 600 62 V 120 H 0 Z"
                    fill="#F4ECFA"
                  />
                  <path
                    d="M0 70 C 100 50 200 90 300 66 C 400 44 500 84 600 62"
                    fill="none"
                    stroke="#5B2C83"
                    strokeWidth="2"
                  />
                  <rect y="120" width="600" height="44" fill="#E7DCF3" />
                  <g fill="#8879B0" opacity=".75">
                    <circle cx="60" cy="140" r="4" />
                    <circle cx="96" cy="148" r="3" />
                    <circle cx="210" cy="136" r="4" />
                    <circle cx="246" cy="150" r="3" />
                    <circle cx="420" cy="140" r="3.5" />
                    <circle cx="520" cy="146" r="3" />
                  </g>
                  <rect y="164" width="600" height="96" fill="#D7C8EC" />
                  <path
                    className="fib"
                    d="M0 190 C 80 176 140 210 220 196 S 360 176 440 196 S 560 206 600 190"
                  />
                  <path
                    className="fib"
                    d="M0 228 C 70 216 150 242 230 230 S 380 212 460 232 S 570 236 600 226"
                    style={{ animationDuration: "7s" }}
                  />
                  <path
                    className="hair"
                    d="M380 250 C 376 210 384 170 388 130 C 391 100 396 70 404 40 C 410 20 420 6 432 -4"
                    fill="none"
                    stroke="#3A1E52"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <ellipse
                    cx="380"
                    cy="244"
                    rx="13"
                    ry="16"
                    fill="#C9BEE3"
                    stroke="#3A1E52"
                    strokeWidth="2"
                  />
                  <g
                    fontFamily="Figtree,sans-serif"
                    fontSize="14"
                    fontWeight="600"
                    fill="#3A1E52"
                  >
                    <text x="20" y="104">
                      Surface
                    </text>
                    <text x="20" y="146">
                      Pigment layer
                    </text>
                    <text x="20" y="252">
                      Deeper skin and collagen
                    </text>
                    <text x="404" y="250">
                      Hair root
                    </text>
                  </g>
                </svg>
              </article>
              <article className="bx b2">
                <LiveStatus variant="bento" />
                <IstClock />
                <div className="big">11 am to 5 pm</div>
                <p>
                  Every day, Sunday included.{" "}
                  <ConfirmText text="[CONFIRM hours]" />
                </p>
              </article>
              <article className="bx b3">
                <div className="num">
                  <span data-count="17">17</span>
                </div>
                <p>treatments across skin, injectables, laser and hair</p>
              </article>
              <article className="bx b4">
                <blockquote>
                  “When you look good, you feel even better, and that feeling
                  should come from trust, not trends.”
                </blockquote>
                <cite>Dr. Divya Sahai</cite>
              </article>
              <article className="bx b5">
                <span className="morph" aria-hidden="true" />
                <span className="tag">Natural</span>
                <h3>A fresher you, not a different face.</h3>
                <p>
                  If a change would look unnatural on you, we will say so.
                </p>
              </article>
              <article className="bx b6">
                <span className="tag">Clear costs</span>
                <h3>A clear estimate before anything begins.</h3>
                <p>Consult, understand, decide. In that order.</p>
                <div className="ticks" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </article>
              <article className="bx b7">
                <span className="tag">For everyone</span>
                <h3>
                  Women and men,{" "}
                  <span className="serif" style={{ color: "var(--plum)" }}>
                    every skin type.
                  </span>
                </h3>
                <p>
                  Hair thinning, acne, pigmentation and unwanted hair are
                  common in both. Settings and plans are chosen for your skin.
                </p>
                <div className="tones" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4 · Treatments: pinned horizontal on desktop, swipe on mobile */}
        <section className="hz" id="treatments" aria-labelledby="tr-h">
          <div className="hz-in" id="hzIn">
            <div className="wrap hz-head">
              <div>
                <div className="kicker">
                  <i />
                  Treatments
                </div>
                <h2 className="h2" id="tr-h" style={{ marginTop: 16 }}>
                  Four ways we <span className="serif">help</span>
                </h2>
              </div>
              <div className="hz-count" aria-hidden="true">
                <span id="hzNo">01</span> <small>/ 04</small>
              </div>
            </div>
            <div className="hz-track" id="hzTrack">
              {GROUPS.map((g, i) => (
                <article
                  className="panel"
                  style={{ "--pc": g.pc } as CSSProperties}
                  key={g.slug}
                >
                  <div className="pl">
                    <span className="no">0{i + 1}</span>
                    <h3>{g.h}</h3>
                    <p>{g.tagline}</p>
                    <div className="svcs">
                      {treatments
                        .filter((t) => t.data.group === g.slug)
                        .map((t) => (
                          <Link
                            key={t.data.slug}
                            href={`/treatments/${t.data.slug}/`}
                          >
                            {t.data.name}
                          </Link>
                        ))}
                    </div>
                  </div>
                  <figure className="pr ph">
                    <Image
                      src={g.img}
                      alt={g.alt}
                      width={675}
                      height={900}
                      sizes="(max-width: 1023px) 84vw, 33vw"
                    />
                    <figcaption>At Pristine</figcaption>
                  </figure>
                </article>
              ))}
              <div className="panel-end">
                <p>
                  Not sure which one you need? That is what the consultation is
                  for.
                </p>
                <TLink
                  href="/contact/#book"
                  event="book"
                  className="btn btn-lav"
                >
                  Book a consultation
                  <span className="ar">
                    <Icon name="ar" size={18} />
                  </span>
                </TLink>
              </div>
            </div>
            <div className="hz-bar" aria-hidden="true">
              <i id="hzBar" />
            </div>
          </div>
        </section>

        {/* 5 · Find care by concern */}
        <section className="concern" aria-labelledby="co-h">
          <div className="wrap">
            <div className="head">
              <div className="kicker">
                <i />
                What patients ask for
              </div>
              <h2 className="h2" id="co-h" style={{ marginTop: 16 }}>
                Find care by <span className="serif">concern</span>
              </h2>
            </div>
            <ul className="pills">
              {CONCERNS.map(([label, slug]) => (
                <li key={slug}>
                  <Link href={`/treatments/${slug}/`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6 · Meet your doctor (sticky chapters) */}
        <section className="dr" id="doctor" aria-labelledby="dr-h">
          <div className="dr-pin" id="drPin">
            <div className="wrap dr-grid">
              <div className="dr-media" id="drMedia">
                {DR_MEDIA.map(([src, alt], i) => (
                  <figure className={`dm${i === 0 ? " on" : ""}`} key={src}>
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      sizes="(max-width: 1023px) 92vw, 44vw"
                    />
                  </figure>
                ))}
                <div className="dm-tag">
                  <b>Dr. Divya Sahai</b>
                  <span>Founder, Pristine Poliklinic</span>
                </div>
                <div className="dm-no" aria-hidden="true">
                  <b id="drNo">01</b>
                  <span>/ 03</span>
                </div>
              </div>
              <div className="dr-text">
                <div className="kicker">
                  <i />
                  Meet your doctor
                </div>
                <h2 id="dr-h">
                  A surgeon&apos;s eye for{" "}
                  <span className="serif">the face.</span>
                </h2>
                <div className="dr-steps" id="drSteps">
                  <article className="ds on">
                    <small>01 · Her training</small>
                    <h3>Trained in surgery of the face and jaw</h3>
                    <p>
                      Maxillofacial surgery is the study of the face from the
                      inside: bone, muscle, nerves and skin. That is the lens
                      Dr. Divya brings to skin, hair and aesthetic care.
                    </p>
                    <div className="facts">
                      <div className="fact">
                        <small>Degrees</small>
                        <b>MDS, FFAC</b>
                      </div>
                      <div className="fact">
                        <small>Registration</small>
                        <b>
                          <ConfirmText text="[CONFIRM council and number]" />
                        </b>
                      </div>
                      <div className="fact">
                        <small>Experience</small>
                        <b>
                          <ConfirmText text="[CONFIRM years]" />
                        </b>
                      </div>
                      <div className="fact">
                        <small>Languages</small>
                        <b>
                          <ConfirmText text="Hindi, English [CONFIRM]" />
                        </b>
                      </div>
                    </div>
                  </article>
                  <article className="ds">
                    <small>02 · How she works</small>
                    <h3>Examination first, every time</h3>
                    <p>
                      She looks closely at your skin or scalp, asks what
                      changed and what you have tried, and explains what she
                      sees in plain words before suggesting anything.
                    </p>
                    <ul className="ticks">
                      <li>One concern can have several causes</li>
                      <li>Options explained with their limits</li>
                      <li>A written estimate before you begin</li>
                    </ul>
                  </article>
                  <article className="ds">
                    <small>03 · In the treatment room</small>
                    <h3>She treats you herself</h3>
                    <p>
                      From peels and lasers to injectables and scalp
                      treatments, Dr. Divya performs your treatment or
                      supervises it directly, and sees you again at follow-up.
                    </p>
                    <ul className="ticks">
                      <li>Small, planned steps</li>
                      <li>Results that still look like you</li>
                      <li>WhatsApp support between visits</li>
                    </ul>
                  </article>
                </div>
                <div className="dr-prog" aria-hidden="true">
                  <i className="on" />
                  <i />
                  <i />
                </div>
                <Magnetic>
                  <TLink
                    href="/contact/#book"
                    event="book"
                    className="btn btn-plum"
                  >
                    Book with Dr. Divya
                    <span className="ar">
                      <Icon name="ar" size={18} />
                    </span>
                  </TLink>
                </Magnetic>
              </div>
            </div>
          </div>
        </section>

        {/* 7 · Inside Pristine */}
        <section className="clinic" id="clinic" aria-labelledby="cl-h">
          <div className="cl-pin" id="clPin">
            <div className="wrap cl-head">
              <div>
                <div className="kicker">
                  <i />
                  Inside Pristine
                </div>
                <h2 className="h2" id="cl-h" style={{ marginTop: 16 }}>
                  A real clinic, <span className="serif">not a stock photo.</span>
                </h2>
              </div>
              <p>
                A ground floor clinic at Gate 2, C-22, Bhagat Singh Marg,
                Tilak Nagar, with a calm waiting area and private treatment
                rooms. Every photo here was taken at the clinic.
              </p>
            </div>
            <div className="wrap">
              <div className="cl-grid" id="clGrid">
                {CLINIC.map(([src, alt, cap, hc]) => (
                  <figure className={`cg${hc ? " hc" : ""}`} key={src}>
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      sizes="(max-width: 860px) 50vw, 33vw"
                    />
                    <figcaption>{cap}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8 · Your first visit */}
        <section className="jr" aria-labelledby="jr-h">
          <div className="wrap">
            <div className="kicker">
              <i />
              Your first visit
            </div>
            <h2 className="h2" id="jr-h" style={{ marginTop: 16 }}>
              Six calm <span className="serif">steps</span>
            </h2>
            <div className="jr-wrap" id="jrWrap">
              <svg
                className="jr-svg"
                id="jrSvg"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="gJ" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#B9A6E8" />
                    <stop offset="1" stopColor="#E7B8C8" />
                  </linearGradient>
                </defs>
                <path className="base" id="jrBase" />
                <path className="draw" id="jrDraw" />
              </svg>
              {JOURNEY.map((s) => (
                <div className="jstep" key={s.n}>
                  <span className="ji" aria-hidden="true">
                    {s.icon}
                  </span>
                  <div className="n">{s.n}</div>
                  <h3>{s.t}</h3>
                  <p>{s.p}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9 · Journal */}
        <section className="lib" aria-labelledby="lib-h">
          <div className="wrap">
            <div className="head">
              <h2 className="h2" id="lib-h">
                Read before you <span className="serif">decide</span>
              </h2>
              <Link className="btn btn-ghost" href="/journal/">
                All articles
                <Icon name="ar" size={18} />
              </Link>
            </div>
            <div className="posts">
              {posts.map((a) => (
                <article className="post" key={a.data.slug}>
                  <div className="cv">
                    <Image
                      src={a.data.image}
                      alt={a.data.imageAlt}
                      fill
                      sizes="(max-width: 860px) 82vw, 30vw"
                    />
                  </div>
                  <div className="bd">
                    <span className="cat">{a.data.category}</span>
                    <h3>
                      <Link href={`/journal/${a.data.slug}/`}>
                        {a.data.h1}
                      </Link>
                    </h3>
                    <div className="meta">
                      Dr. Divya Sahai ·{" "}
                      <ConfirmText text={fmtDate(a.data.datePublished)} /> ·{" "}
                      {a.data.readingTime} read
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 10 · FAQ + contact */}
        <section className="faq" aria-labelledby="faq-h">
          <div className="wrap grid">
            <div>
              <h2 className="h2" id="faq-h">
                Before you <span className="serif">book</span>
              </h2>
              <div className="visit-card">
                <div className="row">
                  <Icon name="pin" size={20} />
                  <span>
                    Gate 2, C-22, Bhagat Singh Marg, Tilak Nagar, Jaipur 302004
                  </span>
                </div>
                <div className="row">
                  <Icon name="clock" size={20} />
                  <span>
                    Every day, 11 am to 5 pm{" "}
                    <ConfirmText text="[CONFIRM hours and holiday rule]" />
                  </span>
                </div>
                <div className="row">
                  <Icon name="ph" size={20} />
                  <span>
                    <a href={tel}>{siteConfig.phone.display}</a>
                  </span>
                </div>
                <div className="row">
                  <Icon name="wa" size={20} />
                  <span>
                    <a href={wa} target="_blank" rel="noopener">
                      WhatsApp {siteConfig.phone.display}
                    </a>
                  </span>
                </div>
                <span className="emg">
                  Medical emergency? Call 108 or 112.
                </span>
              </div>
            </div>
            <Faq items={faq5} id="qas" />
          </div>
        </section>

        {/* 11 · Map */}
        <section className="mapsec" aria-labelledby="map-h">
          <div className="wrap">
            <div className="map-card">
              <div className="map-frame">
                <MapFacade>
                  <svg
                    className="map-fb"
                    viewBox="0 0 400 300"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <rect width="400" height="300" fill="#F1EAF7" />
                    <g
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="16"
                      strokeLinecap="round"
                    >
                      <path d="M-10 80 C 100 94 220 68 410 106" />
                      <path d="M150 -10 C 160 90 172 190 186 310" />
                      <path d="M-10 226 C 120 212 260 236 410 206" />
                    </g>
                    <g fill="none" stroke="#E2D6EF" strokeWidth="6">
                      <path d="M50 -10 L 74 310" />
                      <path d="M300 -10 C 290 100 312 200 296 310" />
                      <path d="M-10 156 L 410 154" />
                    </g>
                    <circle cx="182" cy="128" r="30" fill="#8879B0" opacity=".2">
                      <animate
                        attributeName="r"
                        values="18;36;18"
                        dur="2.6s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <path
                      d="M182 132 c -12 -12 -19 -21 -19 -31 a 19 19 0 0 1 38 0 c 0 10 -7 19 -19 31 z"
                      fill="#5B2C83"
                    />
                    <circle cx="182" cy="101" r="6.5" fill="#FFFFFF" />
                  </svg>
                  <span className="map-note">
                    Static preview. The interactive map loads when you choose
                    it.
                  </span>
                </MapFacade>
              </div>
              <div className="map-info">
                <div className="kicker">
                  <i />
                  Find us
                </div>
                <h2 id="map-h">
                  Gate 2, C-22, <span className="serif">Bhagat Singh Marg</span>
                </h2>
                <p>
                  Tilak Nagar, Jaipur 302004. Look for the wooden Pristine
                  Poliklinic signboard above the grey gate.{" "}
                  <ConfirmText text="[CONFIRM landmark]" />
                </p>
                <LiveStatus variant="map" />
                <div className="ctas">
                  <TLink
                    href={directionsUrl()}
                    event="directions"
                    external
                    className="btn btn-plum"
                  >
                    Get directions
                    <span className="ar">
                      <Icon name="ar" size={18} />
                    </span>
                  </TLink>
                  <TLink href={tel} event="call" className="btn btn-ghost">
                    <Icon name="ph" size={18} />
                    {siteConfig.phone.display}
                  </TLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 12 · Closing CTA */}
        <section className="cta" aria-labelledby="cta-h">
          <CtaCanvas />
          <h2 id="cta-h">
            Ready when <span className="serif">you are.</span>
          </h2>
          <p>
            One unhurried consultation, a clear explanation, and a plan you
            understand. Then you decide.
          </p>
          <span className="magnet-wrap">
            <Magnetic>
              <TLink href="/contact/#book" event="book" className="magnet">
                Book a<br />
                consultation
              </TLink>
            </Magnetic>
          </span>
          <div className="alt">
            <TLink href={tel} event="call" className="btn btn-line">
              <Icon name="ph" size={18} />
              {siteConfig.phone.display}
            </TLink>
            <TLink
              href={wa}
              event="whatsapp"
              external
              className="btn btn-line"
            >
              <Icon name="wa" size={18} />
              WhatsApp
            </TLink>
          </div>
        </section>
      </HomeFx>

      <JsonLd graph={homeGraph()} />
    </>
  );
}

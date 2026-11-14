import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { ConcernFx } from "@/components/home/ConcernFx";

/**
 * "What patients ask for": concern-led treatment cards. A sticky intro with a
 * jump list sits on the left; two columns of cards scroll on the right, the
 * second column drifting at a different speed. Every card carries a small
 * animated drawing of the concern itself, which plays while the card is on
 * screen. On phones the cards become a swipe row.
 */

type Tint = "lilac" | "blush" | "mist" | "plum";
type Concern = {
  id: string;
  group: string;
  name: string;
  line: string;
  tx: [string, string][];
  tint: Tint;
  art: ReactNode;
};

/* ---- the drawings (viewBox 0 0 320 190, line art in brand plum) ---- */

const ArtAcne = (
  <svg viewBox="0 0 320 190" className="ca ca-acne" aria-hidden="true">
    <path className="sk" d="M0 40c60-18 120 14 180-2s100-20 140-4v156H0z" />
    {[
      [70, 92, 9], [118, 128, 7], [162, 84, 8], [210, 120, 10], [250, 80, 6], [96, 160, 6], [196, 166, 7],
    ].map(([x, y, r], i) => (
      <g key={i} className="spot" style={{ animationDelay: `${i * 0.18}s` }}>
        <circle cx={x} cy={y} r={r} />
        <circle cx={x - r / 3} cy={y - r / 3} r={r / 4} className="hl" />
      </g>
    ))}
  </svg>
);

const ArtPigment = (
  <svg viewBox="0 0 320 190" className="ca ca-pig" aria-hidden="true">
    <path className="sk" d="M0 30c80-12 160 10 320-6v166H0z" />
    <path className="pg" d="M58 70c22-20 66-14 74 10s-12 48-42 48-54-36-32-58z" />
    <path className="pg b" d="M186 92c16-14 52-10 58 8s-10 36-34 36-38-28-24-44z" />
    <path className="pg c" d="M126 140c10-8 30-6 34 4s-6 20-20 20-22-16-14-24z" />
    <rect className="beam" x="-30" y="22" width="14" height="168" rx="7" />
  </svg>
);

const ArtHairFall = (
  <svg viewBox="0 0 320 190" className="ca ca-hair" aria-hidden="true">
    <path className="sk" d="M0 150c90-26 230-26 320 0v40H0z" />
    {Array.from({ length: 9 }, (_, i) => {
      const x = 44 + i * 29;
      const y = 150 - Math.sin((i / 8) * Math.PI) * 12;
      return (
        <g key={i}>
          <path
            className="strand"
            pathLength={1}
            style={{ animationDelay: `${i * 0.12}s` }}
            d={`M${x} ${y} C ${x - 6} ${y - 40} ${x + 10} ${y - 80} ${x + (i % 2 ? 14 : -10)} ${y - 118}`}
          />
          <ellipse className="bulb" cx={x} cy={y + 8} rx="5" ry="7" />
        </g>
      );
    })}
  </svg>
);

const ArtUnwanted = (
  <svg viewBox="0 0 320 190" className="ca ca-laser" aria-hidden="true">
    <path className="sk" d="M0 110c100-14 220-14 320 0v80H0z" />
    {Array.from({ length: 16 }, (_, i) => {
      const x = 18 + i * 19;
      return (
        <path
          key={i}
          className="fuzz"
          style={{ animationDelay: `${(i / 16) * 2.4}s` }}
          d={`M${x} 108 q 3 -14 ${i % 2 ? 8 : -4} -24`}
        />
      );
    })}
    <g className="probe">
      <rect x="-16" y="20" width="32" height="62" rx="9" />
      <rect x="-10" y="82" width="20" height="10" rx="3" />
      <path className="ray" d="M0 94v16" />
    </g>
  </svg>
);

const ArtLines = (
  <svg viewBox="0 0 320 190" className="ca ca-lines" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    <path className="brow" d="M60 150c30-22 70-22 100-6M176 144c30-16 70-16 92 6" />
    {[60, 86, 112].map((y, i) => (
      <path
        key={y}
        className="crease"
        style={{ animationDelay: `${i * 0.15}s` }}
        d={`M70 ${y} c 20 -10 40 10 60 0 s 40 -10 60 0 s 40 10 60 0`}
      />
    ))}
  </svg>
);

const ArtDull = (
  <svg viewBox="0 0 320 190" className="ca ca-dull" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    <path className="cheek" d="M40 190c10-80 70-140 140-140s110 50 120 140z" />
    {[
      [110, 92, 14], [176, 76, 10], [222, 118, 12], [150, 134, 8], [250, 70, 7],
    ].map(([x, y, r], i) => (
      <path
        key={i}
        className="spark"
        style={{ animationDelay: `${i * 0.35}s` }}
        d={`M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25}Z`}
      />
    ))}
  </svg>
);

const ArtCircles = (
  <svg viewBox="0 0 320 190" className="ca ca-eye" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    <path className="shade" d="M92 112c40 34 100 34 140 0c-20 40-120 40-140 0z" />
    <path className="lid" d="M84 96c40-44 112-44 152 0c-40 34-112 34-152 0z" />
    <circle className="iris" cx="160" cy="92" r="20" />
    <circle className="pupil" cx="160" cy="92" r="8" />
    <path className="lash" d="M96 82l-10-12M120 66l-6-14M146 58l-2-15M172 58l2-15M198 64l6-14M222 78l10-12" />
  </svg>
);

const ArtPores = (
  <svg viewBox="0 0 320 190" className="ca ca-pores" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    {Array.from({ length: 28 }, (_, i) => {
      const c = i % 7;
      const r = Math.floor(i / 7);
      return (
        <circle
          key={i}
          className="pore"
          style={{ animationDelay: `${(c + r) * 0.08}s` }}
          cx={52 + c * 36 + (r % 2 ? 18 : 0)}
          cy={46 + r * 34}
          r="7"
        />
      );
    })}
  </svg>
);

const ArtSag = (
  <svg viewBox="0 0 320 190" className="ca ca-sag" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    <path className="face" d="M120 10c-40 20-56 70-46 110 8 34 34 58 70 62 30 2 60-12 76-40" />
    <path className="jaw old" d="M74 128c10 30 36 52 72 56 34 2 62-14 78-46" />
    <path className="jaw new" d="M78 118c12 26 36 44 68 46 32 2 58-12 74-40" />
    <g className="lift">
      <path d="M250 150V70" />
      <path d="M238 84l12-14 12 14" />
    </g>
  </svg>
);

const ArtTattoo = (
  <svg viewBox="0 0 320 190" className="ca ca-tat" aria-hidden="true">
    <path className="sk" d="M0 0h320v190H0z" />
    <g className="ink">
      <path d="M160 150c-50-30-74-58-74-84a34 34 0 0 1 74-12a34 34 0 0 1 74 12c0 26-24 54-74 84z" />
      <path d="M118 74c8-12 22-14 30-4" />
    </g>
    {[
      [120, 70], [196, 70], [160, 110], [138, 104], [182, 104], [160, 140],
    ].map(([x, y], i) => (
      <circle key={i} className="zap" style={{ animationDelay: `${i * 0.22}s` }} cx={x} cy={y} r="9" />
    ))}
  </svg>
);

const CONCERNS: Concern[] = [
  {
    id: "acne",
    group: "Skin",
    name: "Acne and marks",
    line: "Active breakouts, the marks they leave and pitted scars each need different care.",
    tx: [
      ["acne-scar-reduction", "Acne and scar reduction"],
      ["chemical-peels", "Chemical peels"],
    ],
    tint: "blush",
    art: ArtAcne,
  },
  {
    id: "pigmentation",
    group: "Skin",
    name: "Pigmentation",
    line: "Patches, melasma and uneven tone, treated once the cause is clear.",
    tx: [
      ["pigmentation-melasma", "Pigmentation and melasma"],
      ["laser-pigmentation-reduction", "Laser pigmentation reduction"],
    ],
    tint: "lilac",
    art: ArtPigment,
  },
  {
    id: "hair-fall",
    group: "Hair",
    name: "Hair fall",
    line: "Thinning often starts inside the body, so the plan starts with why.",
    tx: [
      ["advanced-hair-regrowth", "Advanced hair regrowth"],
      ["prp-gfc-therapy", "PRP and GFC therapy"],
    ],
    tint: "mist",
    art: ArtHairFall,
  },
  {
    id: "unwanted-hair",
    group: "Laser",
    name: "Unwanted hair",
    line: "A course of laser sessions, with settings chosen for Indian skin.",
    tx: [["laser-hair-reduction", "Laser hair reduction"]],
    tint: "plum",
    art: ArtUnwanted,
  },
  {
    id: "lines",
    group: "Injectables",
    name: "Lines and wrinkles",
    line: "Small, precise doses that soften lines and keep your expressions.",
    tx: [
      ["anti-wrinkle-injections", "Anti-wrinkle injections"],
      ["dermal-fillers", "Dermal fillers"],
    ],
    tint: "lilac",
    art: ArtLines,
  },
  {
    id: "dull-skin",
    group: "Skin",
    name: "Dull, tired skin",
    line: "Hydration and gentle resurfacing for skin that has lost its freshness.",
    tx: [
      ["skin-rejuvenation", "Skin rejuvenation"],
      ["hydrating-medical-facial", "Hydrating medical facial"],
    ],
    tint: "blush",
    art: ArtDull,
  },
  {
    id: "dark-circles",
    group: "Skin",
    name: "Dark circles",
    line: "Pigment, thin skin or hollows. The cause decides the treatment.",
    tx: [["dark-circles-reduction", "Dark circles reduction"]],
    tint: "mist",
    art: ArtCircles,
  },
  {
    id: "open-pores",
    group: "Skin",
    name: "Open pores",
    line: "Pores look smaller when oil, texture and skin firmness are improved.",
    tx: [["large-pores-minimisation", "Large pores minimisation"]],
    tint: "lilac",
    art: ArtPores,
  },
  {
    id: "sagging",
    group: "Lift",
    name: "Sagging skin",
    line: "Firmer contours without surgery, planned around the shape of your face.",
    tx: [
      ["hifu-skin-tightening", "HIFU skin tightening"],
      ["non-surgical-facelift", "Non-surgical facelift"],
    ],
    tint: "plum",
    art: ArtSag,
  },
  {
    id: "tattoo",
    group: "Laser",
    name: "A tattoo you regret",
    line: "Ink broken down over several laser sessions, spaced weeks apart.",
    tx: [["laser-tattoo-removal", "Laser tattoo removal"]],
    tint: "blush",
    art: ArtTattoo,
  },
];

function Card({ c, i }: { c: Concern; i: number }) {
  return (
    <article
      className={`cc t-${c.tint}`}
      id={`cc-${c.id}`}
      style={{ order: i }}
    >
      <div className="cc-art">{c.art}</div>
      <div className="cc-bd">
        <span className="cc-g">{c.group}</span>
        <h3>
          <Link href={`/treatments/${c.tx[0][0]}/`}>{c.name}</Link>
        </h3>
        <p>{c.line}</p>
        <div className="cc-tx">
          <small>Usually treated with</small>
          <ul>
            {c.tx.map(([slug, name]) => (
              <li key={slug}>
                <Link href={`/treatments/${slug}/`}>
                  {name}
                  <Icon name="ar" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function ConcernCards({ wa }: { wa: string }) {
  const all = CONCERNS.map((c, i) => ({ c, i }));
  const colA = all.filter(({ i }) => i % 2 === 0);
  const colB = all.filter(({ i }) => i % 2 === 1);
  return (
    <section className="concern2" id="concerns" aria-labelledby="co-h">
      <div className="wrap co-grid">
        <div className="co-intro">
          <div className="kicker">
            <i />
            What patients ask for
          </div>
          <h2 className="h2" id="co-h">
            Start with <span className="serif">what bothers you.</span>
          </h2>
          <p className="co-lede">
            Most people do not arrive asking for a treatment. They arrive with a
            concern. Find yours, see what usually helps, and Dr. Divya will
            confirm the right plan when she examines you.
          </p>
          <nav className="co-jump" aria-label="Concerns">
            <ul>
              {CONCERNS.map((c, i) => (
                <li key={c.id}>
                  <a href={`#cc-${c.id}`} data-cc={c.id}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a className="co-wa" href={wa} target="_blank" rel="noopener">
            <Icon name="wa" size={18} />
            Not sure? Describe it on WhatsApp
          </a>
        </div>

        <div className="co-cards" id="coCards">
          <div className="co-col">
            {colA.map(({ c, i }) => (
              <Card c={c} i={i} key={c.id} />
            ))}
          </div>
          <div className="co-col co-col-b" id="coColB">
            {colB.map(({ c, i }) => (
              <Card c={c} i={i} key={c.id} />
            ))}
            <div className="cc cc-all" style={{ order: 99 }}>
              <span className="cc-g">All 17 treatments</span>
              <h3>
                Skin, injectables, laser <span className="serif">and hair.</span>
              </h3>
              <Link className="btn btn-lav" href="/treatments/">
                See every treatment
                <span className="ar">
                  <Icon name="ar" size={18} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      <ConcernFx />
    </section>
  );
}

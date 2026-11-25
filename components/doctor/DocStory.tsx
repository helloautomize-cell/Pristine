import { accent } from "@/components/accent";
import { ConfirmText } from "@/components/ConfirmChip";

export interface StoryChapter {
  n: string;
  label: string;
  title: string;
  text: string;
  confirm?: string;
}

const PHOTOS = [
  {
    src: "/images/doctor/dr-divya-sahai-desk-blazer.webp",
    alt: "Dr. Divya Sahai, MDS, FFAC, at her desk at Pristine Poliklinic",
  },
  {
    src: "/images/doctor/dr-divya-sahai-skin-analyser.webp",
    alt: "Dr. Divya Sahai beside the skin analyser in her examination room",
  },
  {
    src: "/images/treatments/hair-microneedling-chair.jpg",
    alt: "Dr. Divya Sahai treating a patient’s scalp at Pristine",
  },
];

/** 01: the face in layers, bone to skin, drawn as the chapter arrives. */
function LayersArt() {
  return (
    <svg viewBox="0 0 320 300" className="dxs-art" aria-hidden="true">
      <g className="ly ly-skin">
        <path pathLength="1" d="M160 22c62 0 100 46 98 108-2 74-44 132-98 146-54-14-96-72-98-146-2-62 36-108 98-108z" />
      </g>
      <g className="ly ly-mus">
        <path pathLength="1" d="M96 120c10-22 34-30 52-22M224 120c-10-22-34-30-52-22" />
        <path pathLength="1" d="M108 170c16 26 34 40 52 52M212 170c-16 26-34 40-52 52" />
        <path pathLength="1" d="M128 232c20 12 44 12 64 0" />
      </g>
      <g className="ly ly-bone">
        <path pathLength="1" d="M160 48c48 0 76 36 74 84-1 26-8 48-20 64l-12 40c-12 18-28 26-42 26s-30-8-42-26l-12-40c-12-16-19-38-20-64-2-48 26-84 74-84z" />
        <path pathLength="1" d="M114 126a22 18 0 1 0 44 0a22 18 0 1 0-44 0M162 126a22 18 0 1 0 44 0a22 18 0 1 0-44 0" />
        <path pathLength="1" d="M160 146l-10 34h20z" />
      </g>
      <g className="ly ly-nerve">
        <path pathLength="1" d="M70 150c30-4 52 6 70 24M250 150c-30-4-52 6-70 24" />
      </g>
      <g className="lbl">
        <text x="6" y="40">Skin</text>
        <text x="250" y="70">Bone</text>
        <text x="4" y="196">Muscle</text>
        <text x="258" y="196">Nerve</text>
      </g>
    </svg>
  );
}

/** 02: examine, explain, then treat; the lens passes over a skin patch. */
function ExamArt() {
  return (
    <svg viewBox="0 0 320 300" className="dxs-art" aria-hidden="true">
      <rect className="pad" x="34" y="30" width="252" height="240" rx="22" />
      <g className="skin">
        {Array.from({ length: 7 }).map((_, r) =>
          Array.from({ length: 9 }).map((_, c) => (
            <circle
              key={`${r}-${c}`}
              cx={70 + c * 22 + (r % 2) * 11}
              cy={64 + r * 16}
              r={r === 3 && c === 4 ? 6 : 1.8}
              className={r === 3 && c === 4 ? "spot" : undefined}
            />
          )),
        )}
      </g>
      <g className="lens">
        <circle cx="0" cy="0" r="30" />
        <path d="M21 21l26 26" />
      </g>
      <g className="steps">
        <g>
          <rect x="54" y="208" width="18" height="18" rx="5" />
          <path pathLength="1" d="M58 217l4 4 7-8" />
          <text x="80" y="222">Examine</text>
        </g>
        <g>
          <rect x="146" y="208" width="18" height="18" rx="5" />
          <path pathLength="1" d="M150 217l4 4 7-8" />
          <text x="172" y="222">Explain</text>
        </g>
        <g>
          <rect x="54" y="236" width="18" height="18" rx="5" />
          <path pathLength="1" d="M58 245l4 4 7-8" />
          <text x="80" y="250">Then, if needed, treat</text>
        </g>
      </g>
    </svg>
  );
}

/** 03: seventeen treatments in four groups, all wired to one doctor. */
function NetworkArt() {
  const groups = [
    { name: "Skin care", n: 9, cx: 74, cy: 74 },
    { name: "Injectables", n: 3, cx: 252, cy: 70 },
    { name: "Laser", n: 3, cx: 70, cy: 236 },
    { name: "Hair", n: 2, cx: 254, cy: 236 },
  ];
  return (
    <svg viewBox="0 0 320 300" className="dxs-art" aria-hidden="true">
      {groups.map((g, gi) =>
        Array.from({ length: g.n }).map((_, i) => {
          const a = (i / g.n) * Math.PI * 2 + gi;
          const rr = g.n > 4 ? 30 : 18;
          const x = g.cx + Math.cos(a) * rr;
          const y = g.cy + Math.sin(a) * rr;
          return (
            <g key={`${gi}-${i}`} className="nd" style={{ ["--d" as string]: `${(gi * 4 + i) * 0.04}s` }}>
              <path pathLength="1" d={`M160 150L${x.toFixed(1)} ${y.toFixed(1)}`} />
              <circle cx={x} cy={y} r="5" />
            </g>
          );
        }),
      )}
      <circle className="core" cx="160" cy="150" r="22" />
      <text className="core-t" x="160" y="155">
        1
      </text>
      {groups.map((g) => (
        <text
          key={g.name}
          className="gl"
          x={g.cx}
          y={g.cy + (g.cy < 150 ? -46 : 56)}
        >
          {g.name} · {g.n}
        </text>
      ))}
    </svg>
  );
}

const ARTS = [LayersArt, ExamArt, NetworkArt];
const ART_CAPS = [
  "Bone, muscle, nerve, skin: the order she reads a face in.",
  "Nothing is suggested before this.",
  "17 treatments, 4 groups, 1 doctor.",
];

/**
 * Her story as a horizontal journey. On desktop the stage is CSS-sticky in a
 * tall section and DocV2Fx moves the track sideways with scroll; each chapter
 * gets a local progress (--lp) that draws its illustration and drifts its
 * photo. A progress line along the bottom marks the way. Phones and reduced
 * motion get a plain vertical stack.
 */
export function DocStory({ story }: { story: StoryChapter[] }) {
  return (
    <section className="dx-story" id="story" aria-labelledby="st-h">
      <div className="dxs-stage">
        <div className="dxs-track">
          <header className="dxs-intro">
            <div className="kicker">
              <i /> Her story
            </div>
            <h2 className="h2" id="st-h">
              Trained to rebuild faces.{" "}
              <span className="serif">Now she helps them look rested.</span>
            </h2>
            <p>
              Three chapters, from an operating theatre to a quiet clinic in
              Tilak Nagar.
            </p>
            <span className="dxs-hint" aria-hidden="true">
              Keep scrolling <i />
            </span>
          </header>

          {story.map((c, i) => {
            const Art = ARTS[i % ARTS.length];
            const ph = PHOTOS[i % PHOTOS.length];
            return (
              <article className="dxs-ch" key={c.n} data-i={i}>
                <figure className="dxs-ph">
                  <img src={ph.src} alt={ph.alt} loading="lazy" />
                  <figcaption>
                    <b>{c.n}</b> {c.label}
                  </figcaption>
                </figure>
                <div className="dxs-body">
                  <span className="dxs-num" aria-hidden="true">
                    {c.n}
                  </span>
                  <span className="dxs-lab">
                    Chapter {c.n} · {c.label}
                  </span>
                  <h3>{accent(c.title)}</h3>
                  <p>{c.text}</p>
                  {c.confirm ? (
                    <p className="mut">
                      <ConfirmText text={c.confirm} />
                    </p>
                  ) : null}
                  <div className="dxs-plate">
                    <Art />
                    <span>{ART_CAPS[i % ART_CAPS.length]}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="dxs-ruler" aria-hidden="true">
          <div className="dxs-fill" />
          <ol>
            {story.map((c) => (
              <li key={c.n}>
                <b>{c.n}</b> {c.label}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

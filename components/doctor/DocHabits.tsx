import { accent } from "@/components/accent";

export interface Habit {
  title: string;
  text: string;
}

const KEYS = [
  { k: "Look", v: "below the skin first" },
  { k: "Dose", v: "the least that works" },
  { k: "Stop", v: "while it still looks like you" },
];

/**
 * One face, three readings. Step 1 scans below the skin (bone and muscle
 * show under the scan line), step 2 places small measured points and a
 * session plan, step 3 runs a change meter that stops in the "still you"
 * zone. The plate takes its state from the section's data-step on desktop;
 * phone cards carry their own fixed state.
 */
function Plate({ fixed, uid }: { fixed?: 1 | 2 | 3; uid: string }) {
  const cls = fixed ? `dxp is-fixed st-${fixed}` : "dxp";
  const clip = `dxScan-${uid}`;
  return (
    <div className={cls} aria-hidden="true">
      <div className="dxp-top">
        <span className="dxp-id">
          
          Plate <b className="dxp-n">{fixed ? `0${fixed}` : "01"}</b> / 03
        </span>
        <span className="dxp-key">
          {KEYS.map((k, i) => (
            <span key={k.k} className={`dxp-k k${i + 1}`}>
              <b>{k.k}</b> {k.v}
            </span>
          ))}
        </span>
      </div>
      <svg viewBox="0 0 400 420" className="dxp-svg">
        <defs>
          <clipPath id={clip}>
            <rect className="dxp-cliprect" x="0" y="0" width="400" height={fixed ? 420 : 0} />
          </clipPath>
        </defs>
        {/* under the skin, revealed by the scan (step 1) */}
        <g className="dxp-under" clipPath={`url(#${clip})`}>
          <path className="bn" d="M200 58c66 0 104 50 102 116-1 34-10 64-26 86l-16 56c-16 26-38 38-60 38s-44-12-60-38l-16-56c-16-22-25-52-26-86-2-66 36-116 102-116z" />
          <path className="bn" d="M136 190a30 24 0 1 0 60 0a30 24 0 1 0-60 0M204 190a30 24 0 1 0 60 0a30 24 0 1 0-60 0" />
          <path className="bn" d="M200 214l-14 46h28z" />
          <path className="bn" d="M112 236q44-22 76 4M288 236q-44-22-76 4" />
          <path className="ms" d="M150 92v40M172 84v44M200 80v46M228 84v44M250 92v40" />
          <path className="ms" d="M126 192a40 32 0 1 0 80 0a40 32 0 1 0-80 0M194 192a40 32 0 1 0 80 0a40 32 0 1 0-80 0" />
          <path className="ms" d="M132 248l44 58M268 248l-44 58" />
          <path className="ms" d="M162 312q38 26 76 0" />
        </g>
        {/* the face itself */}
        <g className="dxp-face">
          <path d="M200 40c80 0 128 60 126 140-2 96-56 170-126 196-70-26-124-100-126-196-2-80 46-140 126-140z" />
          <path d="M138 172q28-14 52 0M210 172q24-14 52 0" />
          <path d="M146 196q20-12 40 0q-20 10-40 0zM214 196q20-12 40 0q-20 10-40 0z" />
          <path d="M200 206v58q-8 14 8 16" />
          <path d="M168 318q32 16 64 0" />
        </g>
        <g className="dxp-lines">
          <path d="M160 110q40-8 80 0M164 126q36-6 72 0" />
          <path d="M126 206l-14 6M126 214l-14 10M274 206l14 6M274 214l14 10" />
        </g>
        {/* scan bar (step 1) */}
        <g className="dxp-scan">
          <rect x="40" y="-1" width="320" height="2" />
          <text x="364" y="4">scan</text>
        </g>
        {/* measured points (step 2) */}
        <g className="dxp-pts">
          {[
            [170, 104, "01"],
            [230, 104, "02"],
            [200, 150, "03"],
            [120, 214, "04"],
            [280, 214, "05"],
            [200, 354, "06"],
          ].map(([x, y, d], i) => (
            <g
              key={i}
              className="pt"
              data-k={i}
              transform={`translate(${x} ${y})`}
            >
              <circle className="ring" r="11" />
              <circle r="4" />
              <text x="14" y="-8">
                {d}
              </text>
            </g>
          ))}
        </g>
      </svg>

      {/* session plan (step 2) */}
      <ol className="dxp-plan">
        <li>Plan</li>
        <li>Session</li>
        <li>Review</li>
        <li>Add only if needed</li>
      </ol>

      {/* change meter (step 3) */}
      <div className="dxp-meter">
        <div className="dxp-track">
          <span className="z-ok" />
          <span className="z-no" />
          <i className="dxp-needle" />
          <i className="dxp-stop" />
        </div>
        <div className="dxp-scale">
          <span>Before</span>
          <span className="ok">Still you</span>
          <span className="no">Overdone</span>
        </div>
      </div>
    </div>
  );
}

/**
 * How she works: three habits from surgery, told on one scroll-driven plate.
 */
export function DocHabits({ habits }: { habits: Habit[] }) {
  return (
    <section className="dx-habits" id="habits" aria-labelledby="pr-h" data-step="1">
      <div className="dxh-stage">
        <div className="dxh-copy">
          <div className="kicker">
            <i /> How she works
          </div>
          <h2 className="h2" id="pr-h">
            Three habits <span className="serif">from surgery</span>
          </h2>
          <p className="dxh-sub">
            What a surgeon’s training changes when the treatment is not
            surgery at all.
          </p>
          <ol className="dxh-list">
            {habits.map((h, i) => (
              <li className="dxh-it" key={h.title} data-i={i}>
                <span className="dxh-n">0{i + 1}</span>
                <div>
                  <h3>{accent(h.title)}</h3>
                  <p>{h.text}</p>
                  <div className="dxh-m">
                    <Plate fixed={(i + 1) as 1 | 2 | 3} uid={`m${i}`} />
                  </div>
                </div>
                <span className="dxh-bar" aria-hidden="true">
                  <i />
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="dxh-art">
          <Plate uid="d" />
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";

/** Phrases that get the marker sweep, matched in order. */
const MARK = ["examined", "in writing", "not worth it", "same doctor"];

function mark(text: string): ReactNode {
  const hit = MARK.find((m) => text.includes(m));
  if (!hit) return text;
  const [a, b] = text.split(hit, 2);
  return (
    <>
      {a}
      <mark>{hit}</mark>
      {b}
    </>
  );
}

const ICONS: ReactNode[] = [
  // examined: a lens over a face
  <svg viewBox="0 0 48 48" key="a">
    <path pathLength="1" d="M20 7c8 0 12 6 12 13 0 9-6 15-12 17-6-2-12-8-12-17 0-7 4-13 12-13z" />
    <path pathLength="1" d="M28 28a8 8 0 1 0 0.1 0zM34 34l8 8" />
  </svg>,
  // plan and cost in writing: a page with rupee
  <svg viewBox="0 0 48 48" key="b">
    <path pathLength="1" d="M12 6h18l8 8v28H12z" />
    <path pathLength="1" d="M30 6v8h8M18 22h12M18 28h6M22 34h10" />
    <path pathLength="1" d="M28 26h6M28 29h6M30 29l4 6" />
  </svg>,
  // plainly: a speech bubble with a stop line
  <svg viewBox="0 0 48 48" key="c">
    <path pathLength="1" d="M8 10h32v22H22l-8 8v-8H8z" />
    <path pathLength="1" d="M17 21h14" />
  </svg>,
  // same doctor: a calendar with a return arrow
  <svg viewBox="0 0 48 48" key="d">
    <path pathLength="1" d="M8 12h32v28H8zM8 20h32M16 8v8M32 8v8" />
    <path pathLength="1" d="M18 32a6 6 0 1 0 6-6h-4M20 23l-3 3 3 3" />
  </svg>,
];

/**
 * Her promise as a signed note. On desktop the note is CSS-sticky inside a
 * tall section; DocV2Fx ticks each promise, sweeps a marker under its key
 * phrase, then writes the signature and presses the seal. Phones and
 * reduced motion show the finished note.
 */
export function DocPromise({ promises }: { promises: string[] }) {
  return (
    <section className="dx-promise" id="promise" aria-labelledby="dq-h">
      <div className="dxq-stage">
        <div className="dxq-side">
          <div className="kicker">
            <i /> Her promise to patients
          </div>
          <h2 className="h2" id="dq-h">
            Four things you can <span className="serif">hold her to.</span>
          </h2>
          <figure className="dxq-ph">
            <img
              src="/images/doctor/dr-divya-sahai-head-cutout.webp"
              alt="Dr. Divya Sahai smiling"
              loading="lazy"
              width={943}
              height={1120}
            />
          </figure>
          <p className="dxq-count" aria-hidden="true">
            <b id="dxqN">0</b>
            <span>/ {promises.length} kept on every visit</span>
          </p>
        </div>

        <article className="dxq-note">
          <header className="dxq-head">
            <img
              src="/brand/pristine-monogram-plum.svg"
              alt=""
              width={44}
              height={44}
            />
            <div>
              <b>From the desk of Dr. Divya Sahai</b>
              <span>Pristine Poliklinic · Tilak Nagar, Jaipur</span>
            </div>
          </header>
          <p className="dxq-to">
            To every patient who walks in,
          </p>
          <ol className="dxq-list">
            {promises.map((p, i) => (
              <li className="dxq-it" key={p} data-i={i}>
                <span className="dxq-ic" aria-hidden="true">
                  {ICONS[i % ICONS.length]}
                </span>
                <span className="dxq-tx">
                  <small>Promise 0{i + 1}</small>
                  {mark(p)}
                </span>
                <span className="dxq-tick" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
              </li>
            ))}
          </ol>
          <footer className="dxq-sign">
            <div>
              <span className="dxq-sig" aria-hidden="true">
                Divya Sahai
              </span>
              <svg className="dxq-swash" viewBox="0 0 220 24" aria-hidden="true">
                <path pathLength="1" d="M4 16c40-10 90-14 140-8 26 3 50 2 72-6" />
              </svg>
              <span className="dxq-who">
                Dr. Divya Sahai, MDS, FFAC
              </span>
            </div>
            <span className="dxq-seal" aria-hidden="true">
              <img src="/brand/pristine-monogram-white.svg" alt="" width={40} height={40} />
              <svg viewBox="0 0 100 100">
                <defs>
                  <path id="dxqC" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
                </defs>
                <text>
                  <textPath href="#dxqC" textLength="232" lengthAdjust="spacing">
                    PRISTINE POLIKLINIC · TILAK NAGAR · JAIPUR ·
                  </textPath>
                </text>
              </svg>
            </span>
          </footer>
        </article>
      </div>
    </section>
  );
}

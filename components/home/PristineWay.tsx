import { PristineWayFx } from "@/components/home/PristineWayFx";

/**
 * "The Pristine way": one first consultation told as a story. On desktop the
 * stage pins while you scroll; the time runs from 11:00 to 11:40, the chapter
 * list on the left advances, and an example consultation note on the right is
 * written section by section. On phones every chapter and the full note are
 * simply shown in order. All text is server-rendered and visible without JS.
 */

const CHAPTERS = [
  {
    t: "11:00",
    h: "You talk. She listens.",
    p: "How long has it been there? What have you tried? What worries you most? Nothing is examined until she understands what changed.",
  },
  {
    t: "11:10",
    h: "She looks closely.",
    p: "Under good light and magnification, at your skin or scalp, with questions about sleep, diet, health and routine.",
  },
  {
    t: "11:25",
    h: "She explains it plainly.",
    p: "What is causing it, what can help, what will not, and how long change usually takes. You can ask anything.",
  },
  {
    t: "11:40",
    h: "You leave with a written plan.",
    p: "The steps, the number of visits and the cost, in writing. You decide in your own time. Nothing is booked for you.",
  },
] as const;

export function PristineWay() {
  return (
    <section className="pway" id="pway" aria-labelledby="pway-h">
      <div className="pw-stick">
        <div className="wrap pw-grid">
          <div className="pw-text">
            <div className="kicker">
              <i />
              The Pristine way
            </div>
            <h2 className="pw-h" id="pway-h">
              Nothing starts with a machine.{" "}
              <span className="serif">It starts with a conversation.</span>
            </h2>
            <ol className="pw-rail" aria-label="Your first consultation, step by step">
              {CHAPTERS.map((c, i) => (
                <li className={`pw-ch${i === 0 ? " on" : ""}`} key={c.t} data-i={i}>
                  <span className="pw-t">{c.t}</span>
                  <div>
                    <h3>{c.h}</h3>
                    <p>
                      <span>{c.p}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure className="pw-note" aria-label="An example consultation note">
            <div className="pw-paper">
              <header className="pn-head">
                <span className="pn-mono" aria-hidden="true">
                  P
                </span>
                <div>
                  <b>Consultation note</b>
                  <small>Pristine Poliklinic · Example only</small>
                </div>
                <span className="pn-clock" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9.5" />
                    <path className="pn-hand" d="M12 12V6.5" />
                    <path d="M12 12l3.5 2" />
                  </svg>
                  <b id="pwTime">11:00</b>
                </span>
              </header>

              <div className="pn-body" id="pnBody">
                {/* 1 · Told */}
                <section className="pn-sec on" data-i="0">
                  <h4>What you told us</h4>
                  <ul className="pn-told">
                    <li>
                      <span className="pn-q">Concern</span>
                      <span className="pn-hand-w">Patches on both cheeks</span>
                    </li>
                    <li>
                      <span className="pn-q">Since</span>
                      <span className="pn-hand-w">About eight months</span>
                    </li>
                    <li>
                      <span className="pn-q">Tried</span>
                      <span className="pn-hand-w">Two creams from the chemist</span>
                    </li>
                    <li>
                      <span className="pn-q">Worry</span>
                      <span className="pn-hand-w">It is getting darker in summer</span>
                    </li>
                  </ul>
                </section>

                {/* 2 · Looked */}
                <section className="pn-sec" data-i="1">
                  <h4>What she saw</h4>
                  <div className="pn-look">
                    <svg className="pn-skin" viewBox="0 0 300 140" aria-hidden="true">
                      <rect width="300" height="140" rx="14" className="sk-bg" />
                      <g className="sk-pores">
                        {Array.from({ length: 40 }, (_, k) => (
                          <circle
                            key={k}
                            cx={14 + ((k * 37) % 280)}
                            cy={12 + ((k * 53) % 118)}
                            r={1.4}
                          />
                        ))}
                      </g>
                      <path className="sk-patch" d="M70 46c18-14 52-12 62 6s-6 40-30 42-48-30-32-48z" />
                      <path className="sk-patch b" d="M188 70c12-10 38-8 44 6s-8 28-26 28-30-22-18-34z" />
                      <g className="sk-lens">
                        <circle cx="0" cy="0" r="30" />
                        <path d="M21 21l20 20" />
                      </g>
                    </svg>
                    <ul className="pn-tags">
                      <li>Pigment in the upper layer</li>
                      <li>Mild sun damage</li>
                      <li>Dry skin barrier</li>
                    </ul>
                  </div>
                </section>

                {/* 3 · Explained */}
                <section className="pn-sec" data-i="2">
                  <h4>What it means</h4>
                  <div className="pn-layers" aria-hidden="true">
                    <span className="ly l1">Surface</span>
                    <span className="ly l2">
                      Pigment layer
                      <i className="ly-pin">Here</i>
                    </span>
                    <span className="ly l3">Deeper skin</span>
                  </div>
                  <p className="pn-plain">
                    “It sits close to the surface, so it can be treated. Expect
                    gradual change over months, not days.”
                  </p>
                </section>

                {/* 4 · Plan */}
                <section className="pn-sec" data-i="3">
                  <h4>Your plan</h4>
                  <ol className="pn-plan">
                    <li>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path pathLength={1} d="M4 10.5l4 4 8-9" />
                      </svg>
                      Daily sunscreen and a gentle routine
                    </li>
                    <li>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path pathLength={1} d="M4 10.5l4 4 8-9" />
                      </svg>
                      Peel sessions, spaced a few weeks apart
                    </li>
                    <li>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path pathLength={1} d="M4 10.5l4 4 8-9" />
                      </svg>
                      Review at follow-up, then adjust
                    </li>
                  </ol>
                  <div className="pn-foot">
                    <span className="pn-cost">
                      <small>Cost</small>
                      Written here before you begin
                    </span>
                    <span className="pn-sign">
                      <span className="serif">Dr. Divya Sahai</span>
                      <svg viewBox="0 0 160 14" aria-hidden="true">
                        <path pathLength={1} d="M2 9c30-6 60-8 90-4s50 2 66-3" />
                      </svg>
                    </span>
                  </div>
                </section>
              </div>
            </div>
            <figcaption className="pw-cap">
              An example note, for illustration. Your own plan is written for
              you at the clinic.
            </figcaption>
          </figure>
        </div>

        <div className="pw-prog" aria-hidden="true">
          <i id="pwBar" />
        </div>
      </div>
      <PristineWayFx />
    </section>
  );
}

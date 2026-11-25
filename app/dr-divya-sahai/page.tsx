import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { doctorGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ConfirmText } from "@/components/ConfirmChip";
import { CtaBlock } from "@/components/CtaBlock";
import { DocHabits } from "@/components/doctor/DocHabits";
import { DocHero } from "@/components/doctor/DocHero";
import { DocPromise } from "@/components/doctor/DocPromise";
import { DocStory } from "@/components/doctor/DocStory";
import { DocV2Fx } from "@/components/doctor/DocV2Fx";
import { DoctorFx } from "@/components/doctor/DoctorFx";
import { InnerFx } from "@/components/InnerFx";
import { getDoctor } from "@/lib/content";

export const metadata: Metadata = buildMetadata({
  path: "/dr-divya-sahai/",
  title: "Dr. Divya Sahai, Cosmetic Surgeon in Jaipur",
  description:
    "Dr. Divya Sahai, MDS, FFAC, cosmetic and maxillofacial surgeon and founder of Pristine Poliklinic, Tilak Nagar, Jaipur: training, approach and how to book.",
});

/** Pulls a `## head` block out of the doctor markdown body. */
function sec(body: string, heads: string | string[]): string {
  for (const head of Array.isArray(heads) ? heads : [heads]) {
    const re = new RegExp(
      `^## ${head.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`,
      "m",
    );
    const parts = body.split(re);
    if (parts.length >= 2) return parts[1].split(/^## /m)[0].trim();
  }
  return "";
}

interface Chapter {
  n: string;
  label: string;
  title: string;
  text: string;
  confirm?: string;
}

function chapters(body: string): Chapter[] {
  return sec(body, ["My story", "Her story"])
    .split(/^### /m)
    .filter(Boolean)
    .map((c) => {
      const [head, ...rest] = c.trim().split("\n");
      const [nLabel, title] = head.split(":", 2);
      const [n, label] = nLabel.split(" · ", 2);
      const text = rest.join("\n").trim();
      const m = text.match(/^(.*?)\s*(\[CONFIRM[^\]]*\])?\s*$/s);
      return {
        n: n.trim(),
        label: label.trim(),
        title: title.trim(),
        text: (m?.[1] ?? text).trim(),
        confirm: m?.[2],
      };
    });
}

export default function DoctorPage() {
  const doc = getDoctor();
  const d = doc.data;
  const intro = sec(doc.body, "Intro (word light-up)");
  const story = chapters(doc.body);
  const practise = sec(doc.body, ["Where I practise", "Where she practises"]);
  const cta = sec(doc.body, "CTA");
  const ctaHead = cta.match(/^.*?\.\*?(?=\s|$)/)?.[0] ?? "Meet her *in person.*";
  const introWords = intro.replace(/\s*themselves\.\s*$/, "").split(" ");
  const fact = (l: string) => d.facts.find((f) => f.label === l);
  const words = introWords.filter(Boolean);

  return (
    <InnerFx>
      <DoctorFx>
        <DocHero
          answer={d.answer}
          credentials={d.credentials}
          role={d.role}
          jobTitle={d.jobTitle}
        />

        <section className="dintro" aria-label="In her words">
          <div className="wrap">
            <p className="dintro-t" id="introT">
              {words.map((w, i) => (
                <span className="w" key={i}>
                  {w}{" "}
                </span>
              ))}
              <span className="serif">
                <span className="w">themselves.</span>
              </span>
            </p>
            <div className="dintro-sig">
              <img src={d.images.avatar} alt="" />
              <div>
                <b>{d.name}</b>
                <span>{d.role}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" aria-labelledby="bn-h" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="kicker">
                  <i /> At a glance
                </div>
                <h2 className="h2" id="bn-h" style={{ marginTop: 16 }}>
                  The doctor <span className="serif">you will meet</span>
                </h2>
              </div>
              <p>
                Details marked for confirmation will be checked against her
                certificates before the site goes live.
              </p>
            </div>
            <div className="dbento" id="dbento">
              <figure className="db db-ph">
                <img
                  src="/images/doctor/dr-divya-sahai-desk.jpg"
                  alt="Dr. Divya Sahai at her desk in Pristine Poliklinic scrubs"
                  loading="lazy"
                />
                <figcaption>Sees every patient herself</figcaption>
              </figure>
              <div className="db db-deg">
                <small>Degrees</small>
                <b>{fact("Degrees")?.value}</b>
                <p>
                  <ConfirmText text={fact("Degrees")?.note ?? ""} />
                </p>
              </div>
              <div className="db db-num">
                <small>Treatments offered</small>
                <b>
                  <span className="cnt" data-n={fact("Treatments offered")?.value ?? "17"}>
                    {fact("Treatments offered")?.value ?? "17"}
                  </span>
                </b>
                <p>{fact("Treatments offered")?.note}</p>
              </div>
              <div className="db db-q">
                <svg viewBox="0 0 40 30" aria-hidden="true">
                  <path d="M0 30V17C0 7 5 1 15 0v6c-5 1-7 4-7 9h7v15zm22 0V17c0-10 5-16 15-17v6c-5 1-7 4-7 9h7v15z" />
                </svg>
                <p>
                  When you look good, you feel even better, and that feeling
                  should come from{" "}
                  <span className="serif">trust, not trends.</span>
                </p>
              </div>
              <div className="db db-yrs">
                <small>Experience</small>
                <b>
                  <ConfirmText text={fact("Experience")?.value ?? "[CONFIRM]"} />
                </b>
                <p>{fact("Experience")?.note}</p>
              </div>
              <div className="db db-lang">
                <small>Speaks</small>
                <b>{fact("Languages")?.value}</b>
                <p>Ask your questions in whichever you prefer.</p>
              </div>
              <div className="db db-reg">
                <small>Registration</small>
                <b>
                  <ConfirmText text={fact("Registration")?.value ?? "[CONFIRM]"} />
                </b>
                <p>{fact("Registration")?.note}</p>
              </div>
              <figure className="db db-ph2">
                <img
                  src="/images/doctor/dr-divya-sahai-editorial.jpg"
                  alt="Dr. Divya Sahai in a plum blazer"
                  loading="lazy"
                />
              </figure>
              <div className="db db-face">
                <svg viewBox="0 0 120 140" aria-hidden="true">
                  <path d="M60 8c33 0 50 27 49 59-1 37-23 61-49 66-26-5-48-29-49-66C10 35 27 8 60 8z" />
                  <path d="M30 60q14-7 26 0M64 60q14-7 26 0" />
                  <path d="M60 64v26q-3 6 4 6" />
                  <path d="M45 108q15 9 30 0" />
                  <path d="M14 80q46 50 92 0" strokeDasharray="2 5" />
                </svg>
                <b>Trained in facial anatomy</b>
                <p>Bone, muscle, nerves and skin.</p>
              </div>
            </div>
          </div>
        </section>

        <DocStory story={story} />

        <DocHabits habits={d.habits} />

        <section className="sec dark" aria-labelledby="cr-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="kicker">
                  <i /> Credentials
                </div>
                <h2 className="h2" id="cr-h" style={{ marginTop: 16 }}>
                  On the <span className="serif">record</span>
                </h2>
              </div>
              <p>
                Her degree, fellowship, registration and the hospitals she
                trained in, as she gave them to us.
              </p>
            </div>
            <div className="tl">
              <span className="ln" />
              {d.timeline.map((t) => (
                <div key={t.label}>
                  <small>{t.label}</small>
                  <h3>{t.title}</h3>
                  <p>
                    <ConfirmText text={t.text} />
                  </p>
                </div>
              ))}
            </div>

            <div className="dcar" id="career">
              <div className="dcar-head">
                <h3 className="dcar-h">
                  Her <span className="serif">career</span>
                </h3>
                <p>From teaching to surgery to her own clinic.</p>
              </div>
              <ol className="dcar-list">
                <span className="dcar-rail" aria-hidden="true">
                  <i />
                </span>
                {d.career.map((c) => (
                  <li className="dcar-it" key={c.years}>
                    <span className="dcar-y">{c.years}</span>
                    <div>
                      <b>{c.role}</b>
                      <span>{c.place}</span>
                    </div>
                  </li>
                ))}
              </ol>
              <aside className="dcar-res" aria-labelledby="res-h">
                <small id="res-h">Senior resident at</small>
                <ul>
                  {d.residencies.map((r) => (
                    <li key={r.place}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6M12 8v4M10 10h4" />
                      </svg>
                      <div>
                        <b>{r.place}</b>
                        {r.focus ? <span>{r.focus}</span> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <DocPromise promises={d.promises} />

        <section className="sec" style={{ paddingTop: 0 }} aria-labelledby="cl-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="kicker">
                  <i /> Where she practises
                </div>
                <h2 className="h2" id="cl-h" style={{ marginTop: 16 }}>
                  Pristine, <span className="serif">Tilak Nagar</span>
                </h2>
              </div>
              <p>{practise.replace(/^Pristine, Tilak Nagar\.\s*/, "")}</p>
            </div>
            <div className="mosaic">
              <figure>
                <img
                  src="/images/clinic/storefront-sign.jpg"
                  alt="Pristine Poliklinic entrance and signboard"
                  loading="lazy"
                />
                <figcaption>The entrance</figcaption>
              </figure>
              <figure>
                <img
                  src="/images/clinic/reception.jpg"
                  alt="Reception desk"
                  loading="lazy"
                />
                <figcaption>Reception</figcaption>
              </figure>
              <figure>
                <img
                  src="/images/treatments/hair-microneedling-chair.jpg"
                  alt="Dr. Divya treating a patient’s scalp"
                  loading="lazy"
                />
                <figcaption>Treatment room</figcaption>
              </figure>
              <figure>
                <img
                  src="/images/clinic/waiting-area.jpg"
                  alt="Waiting area outside the doctor’s cabin"
                  loading="lazy"
                />
                <figcaption>Waiting area</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <CtaBlock
          heading={ctaHead}
          text={cta.slice(ctaHead.length).trim()}
          waTitle="Dr. Divya Sahai"
        />
        <DocV2Fx />
      </DoctorFx>
      <JsonLd graph={doctorGraph()} />
    </InnerFx>
  );
}

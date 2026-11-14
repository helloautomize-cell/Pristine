import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { doctorGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { accent } from "@/components/accent";
import { ConfirmText } from "@/components/ConfirmChip";
import { Crumbs } from "@/components/Crumbs";
import { CtaBlock } from "@/components/CtaBlock";
import { DoctorFx } from "@/components/doctor/DoctorFx";
import { Icon } from "@/components/icons/Icon";
import { InnerFx } from "@/components/InnerFx";
import { LiveStatus } from "@/components/home/LiveStatus";
import { TLink } from "@/components/home/TLink";
import { getDoctor } from "@/lib/content";

export const metadata: Metadata = buildMetadata({
  path: "/dr-divya-sahai/",
  title: "Dr. Divya Sahai, Cosmetic Surgeon in Jaipur",
  description:
    "Dr. Divya Sahai, MDS, FFAC, cosmetic and maxillofacial surgeon and founder of Pristine Poliklinic, Tilak Nagar, Jaipur: training, approach and how to book.",
});

/** Pulls a `## head` block out of the doctor markdown body. */
function sec(body: string, head: string): string {
  const re = new RegExp(
    `^## ${head.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`,
    "m",
  );
  const parts = body.split(re);
  if (parts.length < 2) return "";
  return parts[1].split(/^## /m)[0].trim();
}

interface Chapter {
  n: string;
  label: string;
  title: string;
  text: string;
  confirm?: string;
}

function chapters(body: string): Chapter[] {
  return sec(body, "Her story")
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

const WF: string[][] = [
  [
    "/images/doctor/dr-divya-sahai-standing.jpg",
    "/images/clinic/reception.jpg",
    "/images/doctor/dr-divya-sahai-seated.jpg",
    "/images/clinic/waiting-area.jpg",
  ],
  [
    "/images/doctor/dr-divya-sahai-editorial.jpg",
    "/images/doctor/dr-divya-sahai-consultation.jpg",
    "/images/doctor/dr-divya-sahai-coat.jpg",
    "/images/clinic/storefront-sign.jpg",
  ],
  [
    "/images/doctor/dr-divya-sahai-head.jpg",
    "/images/treatments/injectable-prep.jpg",
    "/images/doctor/dr-divya-sahai-standing.jpg",
    "/images/treatments/laser-hair-reduction-arm.jpg",
  ],
];

const STORY_IMGS = [
  "/images/doctor/dr-divya-sahai-coat.jpg",
  "/images/doctor/dr-divya-sahai-consultation.jpg",
  "/images/treatments/hair-microneedling-chair.jpg",
];

const COLS = ["a", "b", "c"];

export default function DoctorPage() {
  const doc = getDoctor();
  const d = doc.data;
  const intro = sec(doc.body, "Intro (word light-up)");
  const story = chapters(doc.body);
  const practise = sec(doc.body, "Where she practises");
  const cta = sec(doc.body, "CTA");
  const ctaSplit = cta.split(/(?<=\.)\s/, 1);
  const introWords = intro.replace(/\s*themselves\.\s*$/, "").split(" ");
  const chips = [...d.credentials.split(",").map((c) => c.trim()), "Founder", d.knowsAbout[0]];
  const fact = (l: string) => d.facts.find((f) => f.label === l);
  const words = introWords.filter(Boolean);

  return (
    <InnerFx>
      <DoctorFx>
        <section className="dh" aria-labelledby="h1">
          <div className="dh-in">
            <div className="dh-txt">
              <div data-hero>
                <Crumbs items={[{ label: "Dr. Divya Sahai" }]} />
              </div>
              <p className="dh-k" data-hero>
                <LiveStatus variant="hero" />
              </p>
              <h1 className="dh-h" id="h1">
                <span className="ln">
                  <span>Dr. Divya</span>
                </span>
                <span className="ln">
                  <span>Sahai</span>
                </span>
                <span className="ln">
                  <span className="serif">surgeon first.</span>
                </span>
              </h1>
              <p className="lede" data-hero data-answer>
                {d.answer}
              </p>
              <div className="dh-chips" data-hero>
                {chips.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
              <div className="ph-actions" data-hero>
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
                <a className="btn btn-ghost" href="#story">
                  Read her story
                </a>
              </div>
            </div>
            <div className="wf" aria-hidden="true">
              {WF.map((col, ci) => (
                <div className={`wf-col ${COLS[ci]}`} key={ci}>
                  <div className="wf-track">
                    {[...col, ...col].map((src, i) => (
                      <figure key={i}>
                        <img
                          src={src}
                          alt=""
                          loading={i < 2 ? "eager" : "lazy"}
                        />
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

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
                  src="/images/doctor/dr-divya-sahai-seated.jpg"
                  alt="Dr. Divya Sahai seated in a white coat"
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
                  <ConfirmText
                    text={`More than ${fact("Experience")?.value ?? "[CONFIRM]"} years`}
                  />
                </b>
                <p>In facial surgery and aesthetics.</p>
              </div>
              <div className="db db-lang">
                <small>Speaks</small>
                <b>Hindi and English</b>
                <p>
                  <ConfirmText text="[CONFIRM]" />
                </p>
              </div>
              <div className="db db-reg">
                <small>Registration</small>
                <b>Dental council</b>
                <p>
                  <ConfirmText text={fact("Registration")?.value ?? "[CONFIRM]"} />
                </p>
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

        <section className="dstory" id="story" aria-labelledby="st-h">
          <div className="wrap dstory-g">
            <div className="dstory-media" aria-hidden="true">
              {STORY_IMGS.map((src, i) => (
                <figure className={`dsm${i === 0 ? " on" : ""}`} key={src}>
                  <img src={src} alt="" loading="lazy" />
                </figure>
              ))}
              <div className="dsm-n">
                <b id="dsN">01</b>
                <span> / 0{STORY_IMGS.length}</span>
              </div>
            </div>
            <div className="dstory-txt">
              <div className="kicker">
                <i /> Her story
              </div>
              <h2 className="h2" id="st-h" style={{ margin: "16px 0 10px" }}>
                Trained to rebuild faces.{" "}
                <span className="serif">Now she helps them look rested.</span>
              </h2>
              {story.map((c, i) => (
                <article className="dch" data-i={i} key={c.n}>
                  <span className="dch-n">
                    {c.n} · {c.label}
                  </span>
                  <h3>{accent(c.title)}</h3>
                  <p>{c.text}</p>
                  {c.confirm ? (
                    <p className="mut">
                      <ConfirmText text={c.confirm} />
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec tint" aria-labelledby="pr-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="kicker">
                  <i /> How she works
                </div>
                <h2 className="h2" id="pr-h" style={{ marginTop: 16 }}>
                  Three habits from <span className="serif">surgery</span>
                </h2>
              </div>
              <p>
                What a surgeon’s training changes when the treatment is not
                surgery at all.
              </p>
            </div>
            <div className="stack">
              {d.habits.map((h, i) => (
                <article className="scard" key={h.title}>
                  <div>
                    <span className="n">0{i + 1}</span>
                    <h3>{accent(h.title)}</h3>
                    <p>{h.text}</p>
                  </div>
                  {i === 0 && (
                    <svg viewBox="0 0 200 220" aria-hidden="true">
                      <path
                        className="f"
                        d="M100 14c52 0 78 42 76 92-2 58-36 96-76 104-40-8-74-46-76-104-2-50 24-92 76-92z"
                      />
                      <path d="M100 14c52 0 78 42 76 92-2 58-36 96-76 104-40-8-74-46-76-104-2-50 24-92 76-92z" />
                      <path d="M52 92q24-12 44 0M108 92q22-12 44 0" />
                      <path d="M100 98v42q-4 10 6 10" />
                      <path d="M76 168q24 14 48 0" />
                      <path
                        d="M40 120q30 30 60 32 30-2 60-32"
                        strokeDasharray="3 7"
                      />
                    </svg>
                  )}
                  {i === 1 && (
                    <svg viewBox="0 0 200 220" aria-hidden="true">
                      <circle className="f" cx="100" cy="110" r="80" />
                      <circle cx="100" cy="110" r="80" />
                      <circle cx="100" cy="110" r="52" />
                      <circle cx="100" cy="110" r="24" />
                      <path d="M100 20v30M100 170v30M10 110h30M160 110h30" />
                      <circle cx="100" cy="110" r="4" />
                    </svg>
                  )}
                  {i === 2 && (
                    <svg viewBox="0 0 200 220" aria-hidden="true">
                      <path
                        className="f"
                        d="M100 200c-44-26-72-60-72-100a72 72 0 0 1 144 0c0 40-28 74-72 100z"
                      />
                      <path d="M100 200c-44-26-72-60-72-100a72 72 0 0 1 144 0c0 40-28 74-72 100z" />
                      <path d="M64 104l26 26 48-52" />
                    </svg>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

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
                Every detail here will be checked against her certificates
                before the site goes live.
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
          </div>
        </section>

        <section className="dq" aria-label="Her approach">
          <div className="wrap dq-g">
            <figure className="dq-ph">
              <img
                src="/images/doctor/dr-divya-sahai-head-cutout.png"
                alt="Dr. Divya Sahai smiling"
                loading="lazy"
              />
            </figure>
            <div>
              <div className="kicker">
                <i /> Her promise to patients
              </div>
              <ul className="dq-list">
                {d.promises.map((p, i) => (
                  <li key={p}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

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
          heading={ctaSplit[0] ?? "Meet her *in person.*"}
          text={cta.slice((ctaSplit[0] ?? "").length).trim()}
          waTitle="Dr. Divya Sahai"
        />
      </DoctorFx>
      <JsonLd graph={doctorGraph()} />
    </InnerFx>
  );
}

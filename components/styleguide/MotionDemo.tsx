"use client";

import { useGsap } from "@/components/motion/useGsap";

const WORDS =
  "Nothing here starts with a machine. It starts with a doctor looking closely at your skin, asking what changed, and telling you honestly what will help. Then, and only then, a plan.";

const MQ_ITEMS = [
  "Examination before treatment",
  "A written plan and cost",
  "Treatments by the doctor",
  "Open all 7 days",
];

export function MotionDemo() {
  const scope = useGsap<HTMLDivElement>(({ gsap, ScrollTrigger, scope }) => {
    gsap.from(scope.querySelector("[data-demo-reveal]")!, {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: scope.querySelector("[data-demo-reveal]"), start: "top 85%", once: true },
    });
    const q = scope.querySelector("[data-demo-words]");
    if (q) {
      const ws = [...q.querySelectorAll(".w")];
      // Dim only as the block nears the viewport, so unloaded/above-fold text keeps full contrast
      ScrollTrigger.create({
        trigger: q,
        start: "top 95%",
        onEnter: () => q.classList.add("armed"),
        onLeaveBack: () => q.classList.remove("armed"),
      });
      ScrollTrigger.create({
        trigger: q,
        start: "top 80%",
        end: "bottom 45%",
        scrub: true,
        onUpdate: (s) => {
          const k = Math.round(s.progress * ws.length);
          ws.forEach((w, i) => w.classList.toggle("on", i < k));
        },
      });
    }
  });

  return (
    <div ref={scope}>
      <p
        data-demo-reveal
        style={{
          padding: 24,
          borderRadius: 24,
          border: "1px solid var(--line)",
          background: "var(--plum-50)",
          color: "var(--ink-2)",
        }}
      >
        This card revealed on scroll (y 40, expo.out, once).
      </p>

      <p
        data-demo-words
        className="wlight"
        style={{
          font: "600 clamp(24px,3vw,38px)/1.2 var(--font-sans)",
          letterSpacing: "-0.03em",
          maxWidth: "26ch",
          margin: "48px 0",
        }}
      >
        {WORDS.split(" ").map((w, i) => (
          <span key={i} className="w" style={{ display: "inline-block" }}>
            {w}
            {"\u00a0"}
          </span>
        ))}
      </p>

      <div
        className="mq"
        style={{ background: "var(--plum)", borderRadius: 16, height: 56, color: "#fff" }}
      >
        <div className="mq-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <span key={copy} style={{ display: "flex" }}>
              {MQ_ITEMS.concat(MQ_ITEMS).map((t, i) => (
                <span
                  key={i}
                  style={{
                    font: "italic 400 20px/1 var(--font-serif)",
                    padding: "0 22px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t}
                  <b style={{ color: "var(--lav-soft)", marginLeft: 44 }}>/</b>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

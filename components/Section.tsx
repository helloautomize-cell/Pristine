import type { ReactNode } from "react";
import { Container } from "./Container";
import { Eyebrow } from "./Eyebrow";
import { Heading } from "./Heading";

export function Section({
  tone,
  eyebrow,
  heading,
  intro,
  aside,
  id,
  className,
  children,
}: {
  tone?: "default" | "tint" | "dark";
  eyebrow?: string;
  heading?: string;
  intro?: string;
  aside?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const cls = ["sec", tone === "tint" ? "tint" : "", tone === "dark" ? "dark" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <section id={id} className={cls}>
      <Container>
        {(eyebrow || heading || intro || aside) && (
          <div className="sec-head">
            <div>
              {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
              {heading ? (
                <Heading level={2} style={{ marginTop: 16 }}>
                  {heading}
                </Heading>
              ) : null}
            </div>
            {intro ? <p>{intro}</p> : null}
            {aside}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

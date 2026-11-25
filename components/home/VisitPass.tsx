import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { TLink } from "@/components/home/TLink";
import { Magnetic } from "@/components/Magnetic";
import { LiveStatus } from "@/components/home/LiveStatus";
import { PassDays } from "@/components/home/PassDays";
import { siteConfig } from "@/lib/site-config";

/**
 * Closing CTA, drawn as a consultation pass: the plum half asks, the paper
 * stub answers the practical questions (who, where, when, what to bring),
 * with the next seven days the clinic is open. Solid colours only. Shared by
 * the home page and, through CtaBlock, every inner page.
 */
export function VisitPass({
  tel,
  wa,
  heading,
  text,
}: {
  tel: string;
  wa: string;
  heading?: ReactNode;
  text?: string;
}) {
  return (
    <section className="vpass" aria-labelledby="cta-h">
      <div className="wrap">
        <div className="vp-card">
          <div className="vp-main">
            <div className="kicker">
              <i />
              Your first visit
            </div>
            <h2 id="cta-h">
              {heading ?? (
                <>
                  Ready when <span className="serif">you are.</span>
                </>
              )}
            </h2>
            <p>
              {text ??
                "One unhurried consultation, a clear explanation and a written plan you understand. Then you decide."}
            </p>
            <div className="vp-ctas">
              <Magnetic>
                <TLink href="/contact/#book" event="book" className="btn vp-book">
                  Book a consultation
                  <span className="ar">
                    <Icon name="ar" size={18} />
                  </span>
                </TLink>
              </Magnetic>
              <TLink href={tel} event="call" className="btn btn-line">
                <Icon name="ph" size={18} />
                {siteConfig.phone.display}
              </TLink>
              <TLink href={wa} event="whatsapp" external className="btn btn-line">
                <Icon name="wa" size={18} />
                WhatsApp
              </TLink>
            </div>
            <svg className="vp-mono" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="56" />
              <circle cx="60" cy="60" r="44" />
              <path d="M60 4v10M60 106v10M4 60h10M106 60h10" />
              <path className="vp-hand h" d="M60 60V34" />
              <path className="vp-hand m" d="M60 60l18 10" />
            </svg>
          </div>

          <div className="vp-tear" aria-hidden="true" />

          <div className="vp-stub">
            <div className="vp-row vp-top">
              <span>Consultation pass</span>
              <LiveStatus variant="map" />
            </div>
            <dl className="vp-dl">
              <div>
                <dt>With</dt>
                <dd>
                  Dr. Divya Sahai
                  <small>MDS, FFAC · Cosmetic and maxillofacial surgeon</small>
                </dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>
                  Gate 2, C-22, Bhagat Singh Marg
                  <small>Tilak Nagar, Jaipur 302004</small>
                </dd>
              </div>
              <div>
                <dt>Bring</dt>
                <dd>
                  The creams and medicines you use
                  <small>and any old reports or photos</small>
                </dd>
              </div>
            </dl>
            <div className="vp-days">
              <span className="vp-dt">
                Open Monday to Saturday, 11 am to 2 pm and 4 pm to 8 pm
              </span>
              <PassDays />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

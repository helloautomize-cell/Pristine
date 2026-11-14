import { Icon } from "@/components/icons/Icon";
import { Magnetic } from "@/components/Magnetic";
import { TLink } from "@/components/home/TLink";
import { CtaCanvas } from "@/components/home/CtaCanvas";
import { accent } from "@/components/accent";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

/** Night closing CTA, shared by inner pages (canvas, magnet, call/WhatsApp). */
export function CtaBlock({
  heading,
  text,
  waTitle,
}: {
  heading: string;
  text: string;
  waTitle: string;
}) {
  const tel = `tel:${siteConfig.phone.e164}`;
  const wa = waLink(waTitle);
  return (
    <section className="cta" aria-labelledby="cta-h">
      <CtaCanvas />
      <h2 id="cta-h">{accent(heading)}</h2>
      <p>{text}</p>
      <span className="magnet-wrap">
        <Magnetic>
          <TLink href="/contact/#book" event="book" className="magnet">
            Book a<br />
            consultation
          </TLink>
        </Magnetic>
      </span>
      <div className="alt">
        <TLink href={tel} event="call" className="btn btn-line">
          <Icon name="ph" size={18} />
          {siteConfig.phone.display}
        </TLink>
        <TLink href={wa} event="whatsapp" external className="btn btn-line">
          <Icon name="wa" size={18} />
          WhatsApp
        </TLink>
      </div>
    </section>
  );
}

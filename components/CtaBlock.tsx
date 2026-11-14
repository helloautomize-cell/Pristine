import { VisitPass } from "@/components/home/VisitPass";
import { accent } from "@/components/accent";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

/** Closing CTA for inner pages: the same consultation pass as the home page. */
export function CtaBlock({
  heading,
  text,
  waTitle,
}: {
  heading: string;
  text: string;
  waTitle: string;
}) {
  return (
    <VisitPass
      tel={`tel:${siteConfig.phone.e164}`}
      wa={waLink(waTitle)}
      heading={accent(heading)}
      text={text}
    />
  );
}

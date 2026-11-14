import type { Metadata } from "next";
import { cookies } from "next/headers";
import { buildMetadata } from "@/lib/seo";
import { thankYouGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { EmergencyNote } from "@/components/EmergencyNote";
import { Icon } from "@/components/icons/Icon";
import { TLink } from "@/components/home/TLink";
import { LeadPing } from "@/components/thankyou/LeadPing";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  ...buildMetadata({
    path: "/thank-you/",
    title: "Thank you | Pristine Poliklinic",
    description: "Your booking request reached Pristine Poliklinic, Jaipur.",
  }),
  robots: { index: false, follow: false, nocache: true },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const jar = await cookies();
  const name = (jar.get("ty_name")?.value ?? "").slice(0, 40);
  const iso = jar.get("ty_time")?.value ?? "";
  let when = "";
  if (iso && !Number.isNaN(Date.parse(iso))) {
    when = `${new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso))} IST`;
  }

  return (
    <section className="ty" aria-labelledby="h1">
      <div className="ty-in">
        <p className="kicker">
          <i /> Request received
        </p>
        <h1 id="h1">
          Thank you{name ? ", " : "."}
          {name ? <span className="serif">{name}.</span> : null}
        </h1>
        <p className="lede">
          We will call or WhatsApp you during clinic hours to confirm a time.
        </p>
        {when ? <p className="ty-time">Received {when}.</p> : null}
        <div className="ph-actions">
          <TLink
            className="btn btn-plum"
            href={`tel:${siteConfig.phone.e164}`}
            event="call"
          >
            <Icon name="ph" size={18} /> Call {siteConfig.phone.display}
          </TLink>
          <TLink
            className="btn btn-ghost"
            href={waLink("Thank you")}
            event="whatsapp"
            external
          >
            <Icon name="wa" size={18} /> WhatsApp
          </TLink>
        </div>
        <EmergencyNote />
      </div>
      {type === "appointment" ? <LeadPing formType="appointment" /> : null}
      <JsonLd graph={thankYouGraph()} />
    </section>
  );
}

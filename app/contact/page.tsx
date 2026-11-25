import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { contactGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import Image from "next/image";
import { Crumbs } from "@/components/Crumbs";
import { EmergencyNote } from "@/components/EmergencyNote";
import { Icon } from "@/components/icons/Icon";
import { InnerFx } from "@/components/InnerFx";
import { LiveStatus } from "@/components/home/LiveStatus";
import { MapFacade } from "@/components/MapFacade";
import { TLink } from "@/components/home/TLink";
import { ConfirmText } from "@/components/ConfirmChip";
import { BookingForm } from "@/components/contact/BookingForm";
import { ContactFx } from "@/components/contact/ContactFx";
import { concernGroups } from "@/lib/booking-server";
import { directionsUrl, siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  path: "/contact/",
  title: "Book a Consultation | Pristine Poliklinic Jaipur",
  description:
    "Book with Dr. Divya Sahai at Pristine Poliklinic, Tilak Nagar, Jaipur. Open Monday to Saturday, 11 am to 2 pm and 4 pm to 8 pm. Call or WhatsApp 91165 22203.",
});

const DAYS = [
  ["Monday", 1],
  ["Tuesday", 2],
  ["Wednesday", 3],
  ["Thursday", 4],
  ["Friday", 5],
  ["Saturday", 6],
  ["Sunday", 0],
] as const;

function localities(): string {
  const towns = siteConfig.serviceArea.filter(
    (a) => a !== "Jaipur" && !a.startsWith("[CONFIRM"),
  );
  return `Patients visit from ${towns.join(", ")} and across Jaipur.`;
}

export default function ContactPage() {
  const tel = `tel:${siteConfig.phone.e164}`;
  const wa = waLink("Your visit");
  return (
    <InnerFx>
      <ContactFx>
        <section className="ph" aria-labelledby="h1" style={{ paddingBottom: 60 }}>
          <div className="wrap">
            <div data-hero>
              <Crumbs items={[{ label: "Your visit" }]} />
            </div>
            <div className="ph-grid">
              <h1 className="ih1" id="h1">
                <span className="ln">
                  <span>Come and</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="serif">see us.</span>
                  </span>
                </span>
              </h1>
              <div data-hero style={{ paddingBottom: 10 }}>
                <p style={{ fontWeight: 600, fontSize: 18 }}>
                  <LiveStatus variant="hero" />
                </p>
                <p className="lede" data-answer style={{ marginTop: 14 }}>
                  Book by WhatsApp, a call or the form. We reply during clinic
                  hours, usually the same day.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="sec"
          id="book"
          style={{ paddingTop: 0 }}
          aria-label="Contact details and booking"
        >
          <div className="wrap cgrid">
            <div className="info" data-stagger>
              <TLink
                className="it"
                href={directionsUrl()}
                event="directions"
                external
              >
                <span className="ic">
                  <Icon name="pin" size={22} />
                </span>
                <span>
                  <small>Address</small>
                  <b>
                    {siteConfig.address.streetAddress},{" "}
                    {siteConfig.address.addressLocality}{" "}
                    {siteConfig.address.postalCode}
                  </b>
                  <span>
                    Open in Google Maps. Near {siteConfig.address.landmark}
                  </span>
                </span>
              </TLink>
              <TLink className="it" href={tel} event="call">
                <span className="ic">
                  <Icon name="ph" size={22} />
                </span>
                <span>
                  <small>Call</small>
                  <b>{siteConfig.phone.display}</b>
                  <span>
                    Second line 91168 22231
                  </span>
                </span>
              </TLink>
              <TLink className="it" href={wa} event="whatsapp" external>
                <span className="ic">
                  <Icon name="wa" size={22} />
                </span>
                <span>
                  <small>WhatsApp</small>
                  <b>{siteConfig.phone.display}</b>
                  <span>
                    Send photos of your concern if you like. Diagnosis needs a
                    visit.
                  </span>
                </span>
              </TLink>
              <a className="it" href={`mailto:${siteConfig.email}`}>
                <span className="ic">
                  <Icon name="mail" size={22} />
                </span>
                <span>
                  <small>Email</small>
                  <b>{siteConfig.email}</b>
                  <span>For reports, records and non-urgent questions.</span>
                </span>
              </a>
              <div className="it" style={{ display: "block" }}>
                <small
                  style={{
                    display: "block",
                    font: "600 12px/1 var(--sans)",
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "var(--ink-2)",
                  }}
                >
                  Follow
                </small>
                <span className="soc-links">
                  <a
                    className="soc"
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener"
                  >
                    <Icon name="ig" size={17} />
                    Instagram
                  </a>
                  <a
                    className="soc"
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener"
                  >
                    <Icon name="fb" size={17} />
                    Facebook
                  </a>
                  <a
                    className="soc"
                    href={siteConfig.social.linkedin}
                    target="_blank"
                    rel="noopener"
                  >
                    <Icon name="in" size={17} />
                    LinkedIn
                  </a>
                </span>
              </div>
              <div className="it" style={{ display: "block" }}>
                <small
                  style={{
                    display: "block",
                    font: "600 12px/1 var(--sans)",
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "var(--ink-2)",
                  }}
                >
                  Hours
                </small>
                <div className="hours">
                  {DAYS.map(([d, i]) => (
                    <div key={d} data-d={i}>
                      <span>{d}</span>
                      <span>{i === 0 ? "Closed" : "11 am–2 pm, 4–8 pm"}</span>
                    </div>
                  ))}
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
                  {siteConfig.hours.confirm}
                </p>
              </div>
              <div className="it it-doc">
                <Image
                  src="/images/doctor/dr-divya-sahai-clinic.webp"
                  alt="Dr. Divya Sahai at Pristine Poliklinic, Tilak Nagar, Jaipur"
                  width={750}
                  height={937}
                  loading="lazy"
                />
                <span>
                  <b>You&apos;ll be seen by Dr. Divya herself</b>
                  <span>
                    The doctor you book with is the doctor who examines you,
                    explains your options and does your treatment.
                  </span>
                </span>
              </div>
              <p className="loc">
                <ConfirmText text={localities()} />
              </p>
              <EmergencyNote className="em" />
            </div>
            <BookingForm concerns={concernGroups()} />
          </div>
        </section>

        <section aria-label="Finding the clinic">
          <div className="bleed">
            <MapFacade>
              <Image
                src="/images/clinic/storefront-street.jpg"
                alt="Pristine Poliklinic gate and entrance from the street"
                fill
                sizes="100vw"
                loading="lazy"
              />
            </MapFacade>
            <div className="cap">
              <div>
                <b>Look for the wooden signboard</b>
                <span>
                  The clinic is on the ground floor behind the grey gate, with
                  Pristine Poliklinic written in white letters above the
                  entrance.
                </span>
              </div>
              <div className="cap-btns">
                <TLink
                  className="btn btn-plum"
                  href={directionsUrl()}
                  event="directions"
                  external
                >
                  Get directions
                  <span className="ar">
                    <Icon name="ar" size={18} />
                  </span>
                </TLink>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" aria-labelledby="gh-h">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <div className="kicker">
                  <i /> Getting here
                </div>
                <h2 className="h2" id="gh-h" style={{ marginTop: 16 }}>
                  Before you <span className="serif">leave home</span>
                </h2>
              </div>
            </div>
            <div className="related" data-stagger>
              <div className="tcard">
                <span className="ic">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3c4 5 6 8.5 6 11a6 6 0 0 1-12 0c0-2.5 2-6 6-11z" />
                    <path d="M9 15a3 3 0 0 0 3 3" />
                  </svg>
                </span>
                <h3>Come with clean skin</h3>
                <p>
                  No makeup on the area if you can. Bring the creams, serums or
                  medicines you use, or photos of their labels.
                </p>
              </div>
              <div className="tcard">
                <span className="ic">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 4l9 5-9 5-9-5z" />
                    <path d="M3 14l9 5 9-5" />
                  </svg>
                </span>
                <h3>Bring reports</h3>
                <p>
                  For hair fall, recent blood tests such as iron, thyroid and
                  vitamin D help. If you have none, we will suggest which ones.
                </p>
              </div>
              <div className="tcard">
                <span className="ic">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                    <path d="M7 17.5c1.5 1 3.2 1.5 5 1.5" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                </span>
                <h3>Parking and access</h3>
                <p>
                  Ground floor entrance. Parking and wheelchair access
                  available.
                </p>
              </div>
            </div>
          </div>
        </section>
      </ContactFx>
      <JsonLd graph={contactGraph()} />
    </InnerFx>
  );
}

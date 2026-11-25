import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { LiveStatus } from "@/components/home/LiveStatus";
import { CookieSettings, DirectionsLink, EmailLink } from "./FooterBits";
import { type NavData } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

/** A link column that becomes an accordion on phones (no JS). */
function Fcol({
  id,
  title,
  links,
  className = "",
}: {
  id: string;
  title: string;
  links: { href: string; label: string }[];
  className?: string;
}) {
  return (
    <nav className={`fcol ${className}`} aria-label={title}>
      <input type="checkbox" id={id} className="fcol-check" />
      <p className="fcol-h">
        <label htmlFor={id}>
          {title}
          <Icon name="plus" size={14} />
        </label>
      </p>
      <ul className="fcol-list">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Site footer. Top: the three things people look for (where, when, how to
 * reach us) as large tiles. Middle: brand, the four treatment groups, clinic
 * and legal links. Bottom: a full-width wordmark sized by its viewBox, so it
 * always fits, then the small print.
 */
export function Footer({ nav }: { nav: NavData }) {
  const a = siteConfig.address;
  const year = new Date().getFullYear();
  return (
    <footer className="sitefoot2">
      <div className="wrap">
        <div className="f2-visit">
          <div className="f2-tile">
            <span className="f2-ic" aria-hidden="true">
              <Icon name="pin" size={20} />
            </span>
            <small>Visit</small>
            <address>
              {a.streetAddress},
              <br />
              {a.addressLocality} {a.postalCode}
            </address>
            <DirectionsLink />
          </div>
          <div className="f2-tile">
            <span className="f2-ic" aria-hidden="true">
              <Icon name="clock" size={20} />
            </span>
            <small>Hours</small>
            <p className="f2-big">{siteConfig.hours.display}</p>
            <LiveStatus variant="map" />
          </div>
          <div className="f2-tile">
            <span className="f2-ic" aria-hidden="true">
              <Icon name="ph" size={20} />
            </span>
            <small>Call or message</small>
            <a className="f2-big" href={`tel:${siteConfig.phone.e164}`}>
              {siteConfig.phone.display}
            </a>
            <span className="f2-links">
              <a className="flink" href={waLink("Footer")} target="_blank" rel="noopener">
                <Icon name="wa" size={16} />
                WhatsApp
              </a>
              <EmailLink />
            </span>
            <span className="fsoc">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener"
                aria-label="Instagram"
                title="Instagram"
              >
                <Icon name="ig" size={17} />
              </a>
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener"
                aria-label="Facebook"
                title="Facebook"
              >
                <Icon name="fb" size={17} />
              </a>
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <Icon name="in" size={17} />
              </a>
            </span>
          </div>
        </div>

        <div className="f2-mid">
          <div className="f2-brand">
            <Image
              src="/brand/pristine-logo-white.svg"
              alt="Pristine Poliklinic"
              width={157}
              height={100}
              className="flogo"
            />
            <p>
              A doctor-led skin, hair and facial aesthetics clinic in Tilak
              Nagar, Jaipur. Every plan starts with an examination by Dr. Divya
              Sahai.
            </p>
            <Link href="/contact/#book" className="btn btn-lav f2-book">
              Book a consultation
              <span className="ar">
                <Icon name="ar" size={18} />
              </span>
            </Link>
          </div>

          <div className="f2-tx">
            <p className="f2-h">
              Treatments
              <Link href="/treatments/">All 17</Link>
            </p>
            <div className="f2-groups">
              {nav.groups.map((g) => (
                <Fcol
                  key={g.slug}
                  id={`fcol-${g.slug}`}
                  title={g.name}
                  links={[
                    ...g.treatments.map((t) => ({
                      href: `/treatments/${t.slug}/`,
                      label: t.name,
                    })),
                    {
                      href: `/treatments/${g.slug}/`,
                      label: `All ${g.name.toLowerCase()}`,
                    },
                  ]}
                />
              ))}
            </div>
          </div>

          <div className="f2-side">
            <Fcol id="fcol-clinic" title="Clinic" links={nav.clinic} />
            <Fcol id="fcol-legal" title="Legal" links={nav.legals} />
          </div>
        </div>

        <svg className="f2-word" viewBox="0 0 1200 150" aria-hidden="true">
          <text x="4" y="122" textLength="1192" lengthAdjust="spacingAndGlyphs">
            Pristine Poliklinic
          </text>
        </svg>

        <div className="fbot">
          <span>
            © {year} {siteConfig.name}. Information on this site is general and
            does not replace a consultation.
          </span>
          <span className="fbot-r">
            <span className="fem">{siteConfig.emergencyLine}</span>
            <span>
              Powered by{" "}
              <a href="https://www.automizemedialabs.com/" target="_blank" rel="noopener nofollow">
                Automize Media Labs
              </a>
            </span>
            <CookieSettings />
          </span>
        </div>
      </div>
    </footer>
  );
}

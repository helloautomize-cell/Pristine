import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { CookieSettings, DirectionsLink, EmailLink } from "./FooterBits";
import { type NavData } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

function Fcol({
  id,
  title,
  links,
}: {
  id: string;
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav className="fcol" aria-label={title}>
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

export function Footer({ nav }: { nav: NavData }) {
  const a = siteConfig.address;
  const year = new Date().getFullYear();
  return (
    <footer className="sitefoot">
      <div className="wrap">
        <div className="fgrid">
          <div className="fcontact">
            <Image
              src="/brand/pristine-logo-white.svg"
              alt="Pristine Poliklinic"
              width={157}
              height={100}
              className="flogo"
            />
            <address>
              {a.streetAddress},
              <br />
              {a.addressLocality} {a.postalCode}
            </address>
            <p className="fhours">
              <Icon name="clock" size={16} />
              {siteConfig.hours.display}
            </p>
            <a className="flink" href={`tel:${siteConfig.phone.e164}`}>
              <Icon name="ph" size={16} />
              {siteConfig.phone.display}
            </a>
            <a
              className="flink"
              href={waLink("Footer")}
              target="_blank"
              rel="noopener"
            >
              <Icon name="wa" size={16} />
              WhatsApp
            </a>
            <EmailLink />
            <DirectionsLink />
          </div>

          {nav.groups.map((g) => (
            <Fcol
              key={g.slug}
              id={`fcol-${g.slug}`}
              title={g.name}
              links={[
                { href: `/treatments/${g.slug}/`, label: `All ${g.name.toLowerCase()}` },
                ...g.treatments.map((t) => ({
                  href: `/treatments/${t.slug}/`,
                  label: t.name,
                })),
              ]}
            />
          ))}
          <Fcol id="fcol-clinic" title="Clinic" links={nav.clinic} />
          <Fcol id="fcol-legal" title="Legal" links={nav.legals} />
        </div>

        <div className="huge" aria-hidden="true">
          {"Pristine".split("").map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>

        <div className="fbot">
          <span>
            © {year} {siteConfig.name}. Information on this site is general and does not
            replace a consultation.
          </span>
          <span className="fbot-r">
            <span className="fem">{siteConfig.emergencyLine}</span>
            <CookieSettings />
          </span>
        </div>
      </div>
    </footer>
  );
}

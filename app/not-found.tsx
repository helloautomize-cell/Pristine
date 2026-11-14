import Link from "next/link";
import { getTreatments } from "@/lib/content";

const QUICK = [
  { href: "/treatments/skin-care/", label: "Skin care" },
  { href: "/treatments/injectables/", label: "Injectables" },
  { href: "/treatments/laser/", label: "Laser" },
  { href: "/treatments/hair-restoration/", label: "Hair restoration" },
  { href: "/dr-divya-sahai/", label: "Dr. Divya Sahai" },
  { href: "/contact/", label: "Contact" },
  { href: "/journal/", label: "Journal" },
];

export default function NotFound() {
  const treatments = getTreatments();
  return (
    <div className="wrap" style={{ padding: "168px 0 110px" }}>
      <div className="kicker">
        <i></i>404
      </div>
      <h1
        className="ih1"
        style={{ marginTop: 22, fontSize: "clamp(40px,6vw,80px)" }}
      >
        This page has moved or no longer <span className="serif">exists.</span>
      </h1>
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          marginTop: 34,
          maxWidth: 720,
        }}
      >
        {QUICK.map((l) => (
          <Link key={l.href} className="nf-chip" href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
      <h2 className="nf-sub">All treatments</h2>
      <ul className="nf-tx">
        {treatments.map((t) => (
          <li key={t.data.slug}>
            <Link href={`/treatments/${t.data.slug}/`}>{t.data.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

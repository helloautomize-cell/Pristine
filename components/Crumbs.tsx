import Link from "next/link";
import { env } from "@/lib/env";

export type Crumb = { label: string; href?: string };

export function Crumbs({ items, jsonld = false }: { items: Crumb[]; jsonld?: boolean }) {
  const trail = [{ label: "Home", href: "/" }, ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${env.SITE_URL}${c.href}` } : {}),
    })),
  };
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {trail.map((c, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href && i < trail.length - 1 ? (
            <Link href={c.href}>{c.label}</Link>
          ) : (
            <span aria-current={i === trail.length - 1 ? "page" : undefined}>{c.label}</span>
          )}
        </span>
      ))}
      {jsonld && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      )}
    </nav>
  );
}

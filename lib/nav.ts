import { getHubs, getLegals, getTreatments } from "@/lib/content";
import type { TreatmentIconName } from "@/components/icons/Icon";

export interface NavTreatment {
  slug: string;
  name: string;
  icon: TreatmentIconName;
}

export interface NavGroup {
  slug: string;
  name: string;
  treatments: NavTreatment[];
}

export interface NavLink {
  href: string;
  label: string;
}

export interface NavData {
  groups: NavGroup[];
  legals: NavLink[];
  clinic: NavLink[];
  doctor: { name: string; credentials: string; href: string; image: string };
}

const HUB_ORDER = ["skin-care", "injectables", "laser", "hair-restoration"];

/** Navigation model for header, mega menu, mobile sheet and footer. */
export function getNavData(): NavData {
  const treatments = getTreatments().map((t) => ({
    slug: t.data.slug,
    name: t.data.name,
    icon: t.data.icon as TreatmentIconName,
    group: t.data.group,
  }));
  const hubs = getHubs().data.hubs;
  const groups = HUB_ORDER.map((slug) => ({
    slug,
    name: hubs.find((h) => h.slug === slug)?.name ?? slug,
    treatments: treatments
      .filter((t) => t.group === slug)
      .map(({ slug: s, name, icon }) => ({ slug: s, name, icon })),
  }));
  return {
    groups,
    legals: getLegals().map((l) => ({ href: `/${l.data.slug}/`, label: l.data.h1 })),
    clinic: [
      { href: "/dr-divya-sahai/", label: "Dr. Divya Sahai" },
      { href: "/contact/", label: "Contact" },
      { href: "/faq/", label: "FAQ" },
      { href: "/journal/", label: "Journal" },
      { href: "/answers/", label: "Patient answers" },
      { href: "/guides/", label: "Patient guides" },
    ],
    doctor: {
      name: "Dr. Divya Sahai",
      credentials: "MDS, FFAC",
      href: "/dr-divya-sahai/",
      image: "/images/doctor/dr-divya-sahai-head.jpg",
    },
  };
}

import Link from "next/link";
import type { Entry } from "@/lib/content";
import type { GuideData } from "@/lib/content/guides";
import { fmtDate } from "@/lib/journal";
import { GuideBadge } from "@/components/guides/GuideIcon";

/** Guide card: journal .post styling with an icon in place of a cover photo. */
export function GuideCard({ guide }: { guide: Entry<GuideData> }) {
  const g = guide.data;
  return (
    <article className="post">
      <div className="bd">
        <GuideBadge name={g.icon} size={48} />
        <span className="cat">
          {g.role === "pillar" ? `Complete guide · ${g.category}` : g.category}
        </span>
        <h3>
          <Link href={`/guides/${g.slug}/`}>{g.h1}</Link>
        </h3>
        <p className="ex">{g.excerpt}</p>
        <span className="meta">
          Dr. Divya Sahai &middot; {fmtDate(g.datePublished)} &middot; {g.readingTime} read
        </span>
      </div>
    </article>
  );
}

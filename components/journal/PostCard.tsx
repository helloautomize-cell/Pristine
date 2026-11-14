import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import type { ArticleData } from "@/lib/content/schema";
import { catKey, fmtDate } from "@/lib/journal";
import { ConfirmText } from "@/components/ConfirmChip";

/** Journal card: cover, category, title, excerpt, meta, stretched link. */
export function PostCard({
  article,
  filter = true,
}: {
  article: Entry<ArticleData>;
  filter?: boolean;
}) {
  const a = article.data;
  const date = fmtDate(a.datePublished);
  return (
    <article className="post" data-g={filter ? catKey(a.category) : undefined}>
      <div className="cv">
        <Image src={a.image} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" />
      </div>
      <div className="bd">
        <span className="cat">{a.category}</span>
        <h3>
          <Link href={`/journal/${a.slug}/`}>{a.h1}</Link>
        </h3>
        <p className="ex">{a.excerpt}</p>
        <span className="meta">
          Dr. Divya Sahai &middot;{" "}
          {date ? (
            `${date} · ${a.readingTime} read`
          ) : (
            <>
              <ConfirmText text={a.datePublished} /> &middot;{" "}
              {a.readingTime} read
            </>
          )}
        </span>
      </div>
    </article>
  );
}

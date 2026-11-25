import Link from "next/link";
import type { Entry } from "@/lib/content";
import type { AnswerData } from "@/lib/content/schema";
import { catKey, fmtDate } from "@/lib/journal";

/** Text-only card (journal .post styling without the cover image). */
export function AnswerCard({
  answer,
  filter = true,
}: {
  answer: Entry<AnswerData>;
  filter?: boolean;
}) {
  const a = answer.data;
  const date = fmtDate(a.datePublished);
  return (
    <article className="post" data-g={filter ? catKey(a.category) : undefined}>
      <div className="bd">
        <span className="cat">{a.category}</span>
        <h3>
          <Link href={`/answers/${a.slug}/`}>{a.h1}</Link>
        </h3>
        <p className="ex">{a.excerpt}</p>
        <span className="meta">
          Dr. Divya Sahai &middot; {date} &middot; {a.readingTime} read
        </span>
      </div>
    </article>
  );
}

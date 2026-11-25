import { getAnswers, type Entry } from "@/lib/content";
import type { AnswerData } from "@/lib/content/schema";

/** Patient answers, newest first. */
export function sortedAnswers(): Entry<AnswerData>[] {
  return getAnswers();
}

/** Up to `n` other answers, same category first. */
export function moreAnswers(slug: string, category: string, n = 3): Entry<AnswerData>[] {
  const others = sortedAnswers().filter((x) => x.data.slug !== slug);
  return [
    ...others.filter((x) => x.data.category === category),
    ...others.filter((x) => x.data.category !== category),
  ].slice(0, n);
}

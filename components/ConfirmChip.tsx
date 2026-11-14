import type { ReactNode } from "react";
import { CONFIRM_RE, showConfirms } from "@/lib/confirm";

/**
 * Renders [CONFIRM ...] inside any string as a yellow chip while the site is
 * not yet live; strips it entirely once production + indexable.
 */
export function ConfirmText({ text }: { text: string }): ReactNode {
  const re = new RegExp(CONFIRM_RE.source, "g");
  if (!re.test(text)) return text;
  if (!showConfirms()) return text.replace(CONFIRM_RE, "").replace(/ {2}/g, " ");
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <mark key={m.index} className="confirm">
        CONFIRM{m[1]}
      </mark>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

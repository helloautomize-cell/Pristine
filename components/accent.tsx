import type { ReactNode } from "react";

/**
 * Turns *text* inside a string into the Instrument Serif italic accent.
 * Used by headings and CTA copy everywhere `*...*` appears in content.
 */
export function accent(text: string): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} className="serif">
        {p}
      </span>
    ) : (
      p
    ),
  );
}

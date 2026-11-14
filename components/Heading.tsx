import type { CSSProperties, JSX } from "react";
import { accent } from "./accent";

const CLASS: Record<string, string | undefined> = {
  hero: "ih1",
  h1: "ih1",
  h2: "h2",
};

export function Heading({
  level = 2,
  variant,
  children,
  className,
  style,
  id,
}: {
  level?: 1 | 2 | 3;
  /** visual style; defaults to h{level} */
  variant?: "hero" | "h1" | "h2" | "h3";
  children: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
}) {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;
  const v = variant ?? `h${level}`;
  const cls =
    v === "h3"
      ? className
      : [CLASS[v], className].filter(Boolean).join(" ");
  return (
    <Tag id={id} className={cls || undefined} style={style}>
      {accent(children)}
    </Tag>
  );
}

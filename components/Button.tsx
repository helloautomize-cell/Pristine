import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { Magnetic } from "./Magnetic";

type Variant = "plum" | "ghost" | "light" | "line";

const CLS: Record<Variant, string> = {
  plum: "btn btn-plum",
  ghost: "btn btn-ghost",
  light: "btn btn-light",
  line: "btn btn-line",
};

export function Button({
  href,
  variant = "plum",
  children,
  magnetic = variant === "plum",
  arrow = variant !== "ghost" && variant !== "line",
  external,
  className,
  onClick,
}: {
  href?: string;
  variant?: Variant;
  children: ReactNode;
  /** magnetic pull; plum only, fine pointers */
  magnetic?: boolean;
  /** show the round arrow chip on the right */
  arrow?: boolean;
  external?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const cls = [CLS[variant], className].filter(Boolean).join(" ");
  const inner = (
    <>
      {children}
      {arrow ? (
        <span className="ar">
          <Icon name="ar" size={18} />
        </span>
      ) : null}
    </>
  );
  const link = !href ? (
    <button className={cls} type="button" onClick={onClick}>
      {inner}
    </button>
  ) : external ? (
    <a className={cls} href={href} target="_blank" rel="noopener" onClick={onClick}>
      {inner}
    </a>
  ) : (
    <Link className={cls} href={href} onClick={onClick}>
      {inner}
    </Link>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}

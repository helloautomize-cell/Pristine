"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { analytics } from "@/lib/analytics";

const FN = {
  book: analytics.bookClick,
  call: analytics.callClick,
  whatsapp: analytics.whatsappClick,
  directions: analytics.directionsClick,
} as const;

type Event = keyof typeof FN;

/** Link that fires the matching analytics event. No-ops until consent. */
export function TLink({
  href,
  event,
  external,
  className,
  ariaLabel,
  children,
}: {
  href: string;
  event: Event;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  if (external)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className={className}
        aria-label={ariaLabel}
        onClick={FN[event]}
      >
        {children}
      </a>
    );
  return (
    <Link href={href} className={className} aria-label={ariaLabel} onClick={FN[event]}>
      {children}
    </Link>
  );
}

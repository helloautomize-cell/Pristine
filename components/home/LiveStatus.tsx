"use client";

import { useEffect, useState } from "react";

type Variant = "hero" | "bento" | "map";

const FALLBACK = "Open daily, 11 am to 5 pm";

function istNow(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  );
}

function status(variant: Variant): { text: string; open: boolean } {
  const mins = istNow().getHours() * 60 + istNow().getMinutes();
  const open = mins >= 660 && mins < 1020;
  if (variant === "bento")
    return { text: open ? "Open now" : "Closed now", open };
  const text = open
    ? "Open now, until 5 pm"
    : mins < 660
      ? "Opens today at 11 am"
      : variant === "map"
        ? "Closed now, opens 11 am tomorrow"
        : "Closed now, opens 11 am";
  return { text, open };
}

/**
 * Live open/closed pill computed in IST (Asia/Kolkata). The server HTML always
 * carries the fallback hours line; the text swaps after mount and the width is
 * reserved in CSS so nothing shifts. Re-checks every minute.
 */
export function LiveStatus({ variant = "hero" }: { variant?: Variant }) {
  const [s, setS] = useState<{ text: string; open: boolean } | null>(null);

  useEffect(() => {
    const tick = () => setS(status(variant));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [variant]);

  return (
    <span className={`live${s && !s.open ? " closed" : ""}`}>
      <i aria-hidden="true" />
      <span className="live-t">{s ? s.text : FALLBACK}</span>
    </span>
  );
}

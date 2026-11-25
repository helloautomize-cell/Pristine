"use client";

import { useEffect, useState } from "react";

type Variant = "hero" | "bento" | "map";

const FALLBACK = "Mon–Sat, 11 am–2 pm & 4–8 pm";

function istNow(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  );
}

function status(variant: Variant): { text: string; open: boolean } {
  const now = istNow();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const open =
    day !== 0 && ((mins >= 660 && mins < 840) || (mins >= 960 && mins < 1200));
  if (variant === "bento")
    return { text: open ? "Open now" : "Closed now", open };
  let text: string;
  if (open) {
    text = mins < 960 ? "Open now, until 2 pm" : "Open now, until 8 pm";
  } else if (day === 0) {
    text = "Closed today, opens Monday at 11 am";
  } else if (mins < 660) {
    text = "Opens today at 11 am";
  } else if (mins < 960) {
    text = "Opens today at 4 pm";
  } else {
    text =
      day === 6
        ? "Closed now, opens Monday at 11 am"
        : variant === "map"
          ? "Closed now, opens 11 am tomorrow"
          : "Closed now, opens 11 am";
  }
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

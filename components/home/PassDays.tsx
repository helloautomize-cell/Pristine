"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Day = { wd: string; d: number; key: string; closed: boolean };

const PLACEHOLDER: Day[] = Array.from({ length: 7 }, (_, i) => ({
  wd: "",
  d: 0,
  key: `p${i}`,
  closed: false,
}));

/** Today in Jaipur, then the six days after it. */
function nextDays(): Day[] {
  const ist = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  );
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(ist);
    x.setDate(ist.getDate() + i);
    return {
      wd: i === 0 ? "Today" : WD[x.getDay()],
      d: x.getDate(),
      key: `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`,
      closed: x.getDay() === 0,
    };
  });
}

/**
 * Seven day chips for the visit pass. The server renders neutral placeholders
 * (day names are not known at build time); real dates swap in after mount.
 * Each chip opens the booking form.
 */
export function PassDays() {
  const [days, setDays] = useState<Day[] | null>(null);
  useEffect(() => {
    const t = requestAnimationFrame(() => setDays(nextDays()));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <ul className="vp-chips">
      {(days ?? PLACEHOLDER).map((d, i) => (
        <li key={d.key} style={{ ["--i" as string]: i }}>
          <Link
            href="/contact/#book"
            className={d.d ? (d.closed ? "closed" : undefined) : "ph"}
            aria-label={
              d.d
                ? d.closed
                  ? `Closed on ${d.wd} ${d.d}`
                  : `Book a visit, ${d.wd} ${d.d}`
                : "Book a visit"
            }
          >
            <small>{d.wd || " "}</small>
            <b>{d.d || " "}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}

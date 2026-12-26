import type { JSX } from "react";
import type { GuideIconName } from "@/lib/content/guides";

const SHAPES: Record<GuideIconName, JSX.Element> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  tube: (
    <>
      <path d="M8.5 8h7v11a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z" />
      <path d="M10 3.5h4V8h-4z" />
      <path d="M10.5 13h3" />
    </>
  ),
  tan: (
    <>
      <path d="M3 19h18" />
      <path d="M7 19a5 5 0 0 1 10 0" />
      <path d="M12 7.5V10M6.3 10.3l1.5 1.5M17.7 10.3l-1.5 1.5" />
    </>
  ),
  hand: (
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7.5a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.8-2.4L3.5 15a1.5 1.5 0 0 1 2.3-1.9L8 15" />
  ),
  spots: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="9" cy="10" r="1.2" />
      <circle cx="14.5" cy="9" r=".8" />
      <circle cx="15" cy="14.5" r="1.4" />
      <circle cx="9.5" cy="15" r=".8" />
    </>
  ),
  window: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="1.5" />
      <path d="M12 3.5v17M4 12h16" />
      <circle cx="16" cy="7.8" r="1.6" />
    </>
  ),
  body: (
    <>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M12 7v8M7 10h10M12 15l-3 6M12 15l3 6" />
    </>
  ),
  face: (
    <>
      <circle cx="12" cy="11" r="7.5" />
      <path d="M9.5 15.2c1.4.9 3.6.9 5 0" />
      <path d="M9.3 9.5h.01M14.7 9.5h.01" />
    </>
  ),
  beam: (
    <>
      <rect x="9" y="2.5" width="6" height="8" rx="2" />
      <path d="M12 10.5v3M12 13.5l-5 7M12 13.5v7.5M12 13.5l5 7" />
    </>
  ),
  hormone: (
    <>
      <path d="M12 3l7 4v8l-7 4-7-4V7z" />
      <circle cx="12" cy="11" r="2.5" />
    </>
  ),
  beard: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0" />
      <path d="M6 9v2c0 5.5 3 9.5 6 9.5s6-4 6-9.5V9" />
      <path d="M9.5 15c1.5.8 3.5.8 5 0" />
    </>
  ),
  checklist: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 2.5h6v3H9z" />
      <path d="M8.5 12l2 2 4-4M8.5 17.5h7" />
    </>
  ),
  ink: (
    <>
      <path d="M4 20l5-1L19.5 8.5a2.1 2.1 0 0 0-3-3L6 16z" />
      <path d="M14.5 7.5l2 2" />
    </>
  ),
  zap: <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" />,
  bandage: (
    <>
      <rect x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-45 12 12)" />
      <path d="M10.5 10.5h.01M13.5 13.5h.01M13.5 10.5h.01M10.5 13.5h.01" />
    </>
  ),
  brush: (
    <>
      <path d="M14 4l6 6-8.5 8.5-6-6z" />
      <path d="M5.5 12.5L3 21l8.5-2.5" />
    </>
  ),
  scar: (
    <>
      <path d="M4 18L20 6" />
      <path d="M7 12.5l3 3M10.5 10l3 3M14 7.5l3 3" />
    </>
  ),
  syringe: (
    <>
      <path d="M17 3l4 4M19 5l-9.5 9.5" />
      <path d="M15 5l4 4-9 9H6v-4z" />
      <path d="M6 18l-3 3M10 10l2 2M12.5 7.5l2 2" />
    </>
  ),
  lips: (
    <>
      <path d="M3 12c2.5-3.5 5-5 7-4l2 1 2-1c2-1 4.5.5 7 4-2.5 4-5.5 6-9 6s-6.5-2-9-6z" />
      <path d="M3 12h18" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M7 17.5c1.5 1 3.2 1.5 5 1.5" />
    </>
  ),
  jaw: (
    <>
      <path d="M5 4v7c0 3 1.5 5.5 4 7.5l1.5 1a3 3 0 0 0 3 0l1.5-1c2.5-2 4-4.5 4-7.5V4" />
      <path d="M9.5 15.5h5" />
    </>
  ),
  cheek: (
    <>
      <path d="M7 3.5c-2 2.5-3 5.5-3 8.5 0 5 3.5 8.5 8 8.5s8-3.5 8-8.5c0-3-1-6-3-8.5" />
      <path d="M7.5 12.5a2 2 0 0 0 3 0M13.5 12.5a2 2 0 0 0 3 0" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M16 3v4M8 3v4M3.5 10h17" />
      <path d="M9 15l2 2 4-4" />
    </>
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 13.5c1 1.8 2.4 2.7 4 2.7s3-.9 4-2.7" />
      <path d="M8.5 13.5h7" />
    </>
  ),
  drop: (
    <>
      <path d="M12 3c4 5 6 8.5 6 11a6 6 0 0 1-12 0c0-2.5 2-6 6-11z" />
      <path d="M9 15a3 3 0 0 0 3 3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  hair: (
    <>
      <path d="M3 21h18" />
      <path d="M7 21c0-6 1-11 3-16M12 21c0-6 .5-11 1.5-16M17 21c0-5-.5-9-2-13" />
    </>
  ),
  baby: (
    <>
      <circle cx="12" cy="10" r="6" />
      <path d="M10 9h.01M14 9h.01M10.5 12c.9.6 2.1.6 3 0" />
      <path d="M8 16.5c-1.5 1.2-2.5 2.6-3 4.5M16 16.5c1.5 1.2 2.5 2.6 3 4.5" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
      <path d="M7.5 14h9" />
    </>
  ),
  part: (
    <>
      <path d="M12 3v18" />
      <path d="M4 20c1-6 3-11 7-16M20 20c-1-6-3-11-7-16" />
    </>
  ),
  thermo: (
    <>
      <path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z" />
      <path d="M12 9v7" />
    </>
  ),
  head: (
    <>
      <path d="M6 20v-3.5C4.7 15 4 13.2 4 11a8 8 0 0 1 16 0c0 2.2-.7 4-2 5.5V20" />
      <path d="M4.3 13c1.7-.6 2.4-1.8 2.4-3.5M19.7 13c-1.7-.6-2.4-1.8-2.4-3.5" />
    </>
  ),
  hairline: (
    <>
      <path d="M5 21v-8a7 7 0 0 1 14 0v8" />
      <path d="M5 13c0-2 1-3.5 2.5-4.5L9 12l3-3 3 3 1.5-3.5C18 9.5 19 11 19 13" />
    </>
  ),
  pill: (
    <>
      <path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7z" />
      <path d="M8.5 8.5l7 7" />
    </>
  ),
  flakes: (
    <>
      <path d="M3 9c2.5-4 5.5-6 9-6s6.5 2 9 6" />
      <path d="M7 9V7M12 8V6M17 9V7" />
      <path d="M7 13.5h.01M12 12.5h.01M17 13.5h.01M9.5 17h.01M14.5 17h.01M7 20.5h.01M12 20.5h.01M17 20.5h.01" />
    </>
  ),
  helmet: (
    <>
      <path d="M3 14a9 9 0 0 1 18 0v4a2 2 0 0 1-2 2H7a4 4 0 0 1-4-4z" />
      <path d="M21 11h-7a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h7" />
    </>
  ),
  scales: (
    <>
      <path d="M12 3v18M8 21h8M5 7h14" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
    </>
  ),
  bottle: (
    <>
      <path d="M7 10h10v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
      <path d="M10 10V6h4v4M12 6V3h4" />
      <path d="M10 15h4" />
    </>
  ),
  moon: (
    <>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
      <path d="M17 4v3M15.5 5.5h3" />
    </>
  ),
  dropper: (
    <>
      <path d="M10 9V5a2 2 0 0 1 4 0v4" />
      <path d="M8 9h8M10 9v6l2 3 2-3V9" />
      <path d="M12 21h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-2.8 8-7 10-4.2-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  pimple: (
    <>
      <path d="M3 17h4c1.5 0 2-1 2.5-2.5C10 13 10.8 12 12 12s2 1 2.5 2.5C15 16 15.5 17 17 17h4" />
      <path d="M12 8.5V6M8 9.5L6.5 7.5M16 9.5l1.5-2" />
      <path d="M3 21h18" />
    </>
  ),
  search: (
    <>
      <path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z" />
      <path d="M15.3 15.3L21 21" />
      <path d="M8.5 9.5h.01M12.5 9h.01M10.5 12.5h.01" />
    </>
  ),
  cycle: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-3.5L4 9" />
      <path d="M4 4v5h5" />
      <path d="M4 13a8 8 0 0 0 14.5 3.5L20 15" />
      <path d="M20 20v-5h-5" />
    </>
  ),
  torso: (
    <>
      <path d="M9 3v2.5L4.5 7.5V13l2 1v7h11v-7l2-1V7.5L15 5.5V3" />
      <path d="M12 9v8" />
      <path d="M9.5 11h.01M14.5 13h.01M9.5 15.5h.01" />
    </>
  ),
  microscope: (
    <>
      <path d="M9 4l4-1 2 7-4 1z" />
      <path d="M14.5 7a6 6 0 0 1 1.5 11" />
      <path d="M5 21h14M7 17h7" />
      <path d="M12 11.5l.5 2" />
    </>
  ),
  apple: (
    <>
      <path d="M12 8c-2-1.5-6.5-1.5-6.5 4 0 4.5 3 9 5 9 .8 0 1-.5 1.5-.5s.7.5 1.5.5c2 0 5-4.5 5-9 0-5.5-4.5-5.5-6.5-4z" />
      <path d="M12 8c0-2.5 1-4 3-5" />
    </>
  ),
  rings: (
    <>
      <path d="M9 9a6 6 0 1 1 0 12A6 6 0 0 1 9 9z" />
      <path d="M15 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12z" />
      <path d="M7.5 6L9 4l1.5 2L9 8z" />
    </>
  ),
  hourglass: (
    <>
      <path d="M6 3h12M6 21h12" />
      <path d="M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4" />
    </>
  ),
  sparkle: (
    <>
      <path d="M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      <path d="M19 3v4M17 5h4" />
    </>
  ),
  razor: (
    <>
      <path d="M5 4h14v5H5z" />
      <path d="M8 6.5h8" />
      <path d="M12 9v3M10.5 12h3v9h-3z" />
    </>
  ),
  comb: (
    <>
      <path d="M3 7h18v4H3z" />
      <path d="M4.5 11v7M8 11v6M11.5 11v6M15 11v6M19.5 11v7" />
    </>
  ),
  calcheck: (
    <>
      <path d="M4 6h16v14H4z" />
      <path d="M4 10h16M8 3.5V7M16 3.5V7" />
      <path d="M9 15l2 2 4-4" />
    </>
  ),
};

export function GuideIcon({ name, size = 24 }: { name: GuideIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SHAPES[name]}
    </svg>
  );
}

/** Round plum badge holding a guide icon, used in place of a photo. */
export function GuideBadge({ name, size = 52 }: { name: GuideIconName; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: "50%",
        background: "var(--plum-50)",
        color: "var(--plum)",
        border: "1px solid var(--line)",
        display: "inline-grid",
        placeItems: "center",
        justifySelf: "start",
      }}
    >
      <GuideIcon name={name} size={Math.round(size * 0.48)} />
    </span>
  );
}

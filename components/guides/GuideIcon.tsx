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

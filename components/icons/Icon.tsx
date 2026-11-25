import type { JSX } from "react";

export type UiIconName =
  | "ar"
  | "left"
  | "cal"
  | "ph"
  | "wa"
  | "pin"
  | "clock"
  | "plus"
  | "menu"
  | "x"
  | "pause"
  | "play"
  | "mail"
  | "search"
  | "ig"
  | "fb"
  | "in";

export type TreatmentIconName =
  | "beam"
  | "dots"
  | "drop"
  | "eye"
  | "fill"
  | "follicle"
  | "grow"
  | "ink"
  | "layers"
  | "leaf"
  | "lift"
  | "line"
  | "patch"
  | "pore"
  | "spark"
  | "tone"
  | "wave";

const UI: Record<UiIconName, JSX.Element> = {
  ar: <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />,
  left: <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M11 6l-6 6 6 6" />,
  cal: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M16 2.5v4M8 2.5v4M3 9.5h18" />
    </g>
  ),
  ph: <path fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2z" />,
  wa: <path fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-3.8A8.5 8.5 0 1 1 20 11.5z" />,
  pin: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </g>
  ),
  clock: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </g>
  ),
  plus: <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M12 5v14M5 12h14" />,
  menu: <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M4 8h16M4 16h11" />,
  x: <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />,
  pause: <path fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" d="M9 6v12M15 6v12" />,
  play: <path fill="currentColor" d="M8 5.5v13l11-6.5z" />,
  mail: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
    </g>
  ),
  search: (
    <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </g>
  ),
  ig: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </g>
  ),
  fb: <path fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  in: (
    <g fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4v2a6 6 0 0 1 2-2z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </g>
  ),
};

const TREATMENT: Record<TreatmentIconName, string> = {
  drop: 'M12 3c4 5 6 8.5 6 11a6 6 0 0 1-12 0c0-2.5 2-6 6-11z|M9 15a3 3 0 0 0 3 3',
  leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14|M5 19l7-7',
  layers: 'M12 4l9 5-9 5-9-5z|M3 14l9 5 9-5',
  wave: 'M3 12c2-4 4 4 6 0s4-4 6 0 4 4 6 0|M4 7c4-3 12-3 16 0M4 17c4 3 12 3 16 0',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z|M19 17l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  dots: '',
  tone: 'M12 3.5v17|M12 8h5M12 12h7M12 16h5',
  eye: 'M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z|M7 17.5c1.5 1 3.2 1.5 5 1.5',
  pore: '',
  fill: 'M15 3c-5 0-8 4-8 9s3 9 7 9l1.5-2-1-2 1.5-1.2-1-2.6c1.6-1.8 2.2-4.6 2-7.2-.2-1.6-.8-2.6-2-3z',
  lift: 'M7 20c-1.5-2-2.5-5-2.5-8.5C4.5 6.5 8 3 12 3|M15 15V6M11.5 9.5 15 6l3.5 3.5',
  line: 'M4 8c3-2 6-2 8 0s5 2 8 0|M4 13c3-1.5 6-1.5 8 0s5 1.5 8 0|M4 18h16',
  beam: 'M12 10.5v3M12 13.5l-5 7M12 13.5v7.5M12 13.5l5 7',
  patch: 'M8.5 10.5c1.5-2 4.5-1.5 4.5 1s-3.5 3-4.5 1.5|M5 19L19 5',
  ink: 'M4 20l5-1L19.5 8.5a2.1 2.1 0 0 0-3-3L6 16z|M14.5 7.5l2 2',
  follicle: 'M3 11h18v10H3z|M12 19c-.5-4 0-9 1.5-16',
  grow: 'M12 21v-9|M12 12C12 7 8.5 4 4 4c0 5 3.5 8 8 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7z',
};

export function Icon({
  name,
  size = 24,
  title,
  className,
}: {
  name: UiIconName;
  size?: number;
  title?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {UI[name]}
    </svg>
  );
}

export function TreatmentIcon({
  name,
  size = 24,
  className,
}: {
  name: TreatmentIconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "dots" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="9" cy="10" r="1.2" />
          <circle cx="14.5" cy="9" r=".8" />
          <circle cx="15" cy="14.5" r="1.4" />
          <circle cx="9.5" cy="15" r=".8" />
        </>
      )}
      {name === "pore" && (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="9" cy="9" r="1" />
          <circle cx="15" cy="9" r="1" />
          <circle cx="9" cy="15" r="1" />
          <circle cx="15" cy="15" r="1" />
          <circle cx="12" cy="12" r="1" />
        </>
      )}
      {name === "tone" && <circle cx="12" cy="12" r="8.5" />}
      {name === "patch" && <circle cx="12" cy="12" r="8.5" />}
      {name === "beam" && <rect x="9" y="2.5" width="6" height="8" rx="2" />}
      {name === "follicle" && <ellipse cx="12" cy="18.5" rx="2" ry="2.5" />}
      {name === "eye" && <circle cx="12" cy="12" r="2.5" />}
      {TREATMENT[name].split("|")
        .filter(Boolean)
        .map((d) => (
          <path key={d} d={d} />
        ))}
    </svg>
  );
}

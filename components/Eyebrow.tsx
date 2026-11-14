import type { ReactNode } from "react";

export function Eyebrow({ children, noDot }: { children: ReactNode; noDot?: boolean }) {
  return (
    <div className={noDot ? "kicker no-dot" : "kicker"}>
      <i aria-hidden="true"></i>
      {children}
    </div>
  );
}

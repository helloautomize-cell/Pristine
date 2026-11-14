import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { MONOGRAM_D, MONOGRAM_VIEWBOX } from "./og-monogram";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const root = process.cwd();
const font = (f: string) =>
  readFileSync(path.join(root, "resources", "fonts", f));
const asset = (p: string) =>
  `data:image/png;base64,${readFileSync(path.join(root, "public", p)).toString("base64")}`;

export function ogFonts() {
  return [
    { name: "Figtree", data: font("Figtree-500.ttf"), weight: 500 as const },
    { name: "Figtree", data: font("Figtree-700.ttf"), weight: 700 as const },
  ];
}

/** Em/en dashes are not allowed in rendered OG text. */
export const noDash = (s: string) => s.replace(/[—–]/g, ", ").replace(/\s{2,}/g, " ");

export function Monogram({ size = 88 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={MONOGRAM_VIEWBOX}
      style={{ display: "flex" }}
    >
      <path fill="#FFFFFF" d={MONOGRAM_D} />
    </svg>
  );
}

function Wordmark({ size = 88, fontSize = 34 }: { size?: number; fontSize?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Monogram size={size} />
      <div
        style={{
          fontSize,
          fontWeight: 700,
          color: "#FFFFFF",
          letterSpacing: "0.02em",
        }}
      >
        Pristine Poliklinic
      </div>
    </div>
  );
}

const DOCTOR_IMG = () => asset("images/doctor/dr-divya-sahai-editorial-cutout.png");

/**
 * Shared 1200x630 OG layout: deep plum field, white monogram + wordmark,
 * kicker, large Figtree title, sub-line. Optional doctor cutout on the
 * right for clinic, treatment and doctor pages. No text below 32px.
 */
export function ogImage({
  kicker,
  title,
  sub,
  withDoctor = true,
}: {
  kicker: string;
  title: string;
  sub?: string;
  withDoctor?: boolean;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #3A1E52 0%, #5B2C83 100%)",
          fontFamily: "Figtree",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 60px",
            flex: withDoctor ? "0 0 62%" : "1 1 100%",
          }}
        >
          <Wordmark />
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                fontSize: 33,
                fontWeight: 500,
                color: "#DCCFEE",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {noDash(kicker)}
            </div>
            <div
              style={{
                fontSize: title.length > 52 ? 58 : 72,
                fontWeight: 700,
                color: "#FFFFFF",
                lineHeight: 1.08,
              }}
            >
              {noDash(title)}
            </div>
            {sub ? (
              <div style={{ fontSize: 34, fontWeight: 500, color: "#E7DCF3", lineHeight: 1.25 }}>
                {noDash(sub)}
              </div>
            ) : null}
          </div>
          <div style={{ fontSize: 32, fontWeight: 500, color: "#BBA7DC" }}>
            Tilak Nagar, Jaipur
          </div>
        </div>
        {withDoctor ? (
          <div
            style={{
              display: "flex",
              flex: "0 0 38%",
              alignItems: "flex-end",
              justifyContent: "center",
            }}
          >
            <img
              src={DOCTOR_IMG()}
              width={430}
              height={580}
              style={{ objectFit: "contain", objectPosition: "bottom" }}
              alt=""
            />
          </div>
        ) : null}
      </div>
    ),
    { ...OG_SIZE, fonts: ogFonts() },
  );
}

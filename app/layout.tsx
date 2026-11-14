import type { Metadata } from "next";
import { Figtree, Instrument_Serif, Noto_Sans_Devanagari } from "next/font/google";
import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";
import { getNavData } from "@/lib/nav";
import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";
import { MobileBar } from "@/components/shell/MobileBar";
import { DeferredChrome } from "@/components/shell/DeferredChrome";
import { AnalyticsLoader } from "@/components/shell/AnalyticsLoader";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
  preload: true,
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  preload: false,
  display: "swap",
});

const deva = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600"],
  variable: "--font-deva",
  preload: false,
  display: "swap",
});

export function generateMetadata(): Metadata {
  const indexable = env.SITE_INDEXABLE;
  return {
    metadataBase: new URL(env.SITE_URL),
    title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
    description: siteConfig.description,
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nav = getNavData();
  return (
    <html
      lang="en-IN"
      className={`${figtree.variable} ${instrument.variable} ${deva.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
      </head>
      <body>
        <Header nav={nav} />
        <main id="main">{children}</main>
        <Footer nav={nav} />
        <MobileBar />
        <DeferredChrome />
        <AnalyticsLoader gaId={env.GA4_ID} />
        {/* Global JSON-LD slot (Phase 7) */}
      </body>
    </html>
  );
}

import type { Entry } from "@/lib/content";
import { getDoctor } from "@/lib/content";
import type { LegalData } from "@/lib/content/schema";
import { LEGAL_H1_ACCENT } from "@/lib/content/extras";
import { fmtDate, tocFromHtml } from "@/lib/journal";
import { siteConfig } from "@/lib/site-config";
import { Crumbs } from "@/components/Crumbs";
import { InnerFx } from "@/components/InnerFx";
import { ReadProgress } from "@/components/journal/ReadProgress";

const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** h1 with masked lines: plain part, then the serif accent tail. */
function LegalH1({ h1, tail }: { h1: string; tail: string | undefined }) {
  const ends = !!tail && h1.endsWith(tail);
  const prefix = ends ? h1.slice(0, h1.length - tail.length).trim() : "";
  if (!prefix)
    return (
      <h1 className="ih1" id="h1">
        <span className="ln">
          <span>
            <span className="serif">{h1}</span>
          </span>
        </span>
      </h1>
    );
  return (
    <h1 className="ih1" id="h1">
      <span className="ln">
        <span>{prefix}</span>
      </span>
      <span className="ln">
        <span>
          <span className="serif">{tail}</span>
        </span>
      </span>
    </h1>
  );
}

/**
 * Shared template for the seven legal pages, matching the privacy design
 * reference. The "Draft" callout renders in development only, when the
 * frontmatter status starts with "Draft".
 */
export function LegalPage({ legal }: { legal: Entry<LegalData> }) {
  const a = legal.data;
  const doctor = getDoctor().data;
  const toc = tocFromHtml(legal.html);
  const updated = fmtDate(a.lastUpdated, "long") ?? a.lastUpdated;

  const dev = process.env.NODE_ENV === "development";
  const statusText = a.status.replace(/\[CONFIRM[^\]]*\]/g, "").trim();
  const marks = (a.status.match(/\[CONFIRM[^\]]*\]/g) ?? [])
    .map(
      (c) =>
        ` <mark class="confirm">${escHtml(c.replace(/[[\]]/g, ""))}</mark>`,
    )
    .join("");
  const draft =
    dev && /^draft/i.test(statusText)
      ? `<div class="callout"><b>${escHtml(statusText)}</b><p>This page is a plain-language draft. It should be checked before the site goes live.${marks}</p></div>`
      : "";

  const contact =
    `<div class="review contact" style="margin-top:50px">` +
    `<img src="${doctor.images.avatar}" alt="" width="64" height="64" style="object-position:50% 15%">` +
    `<div><b>Questions about this page?</b>` +
    `<span>Call or WhatsApp <a href="tel:${siteConfig.phone.e164}">${siteConfig.phone.display}</a>, or write to <a href="mailto:${siteConfig.email}">${siteConfig.email}</a>.</span></div></div>`;

  const body = draft + legal.html + contact;

  return (
    <InnerFx>
      <ReadProgress />
      <section className="art-h" aria-labelledby="h1">
        <div className="wrap">
          <div data-hero>
            <Crumbs items={[{ label: a.h1 }]} />
          </div>
          <LegalH1 h1={a.h1} tail={LEGAL_H1_ACCENT[a.slug]} />
          <p className="lede" data-answer data-hero>
            {a.lede}
          </p>
          <p className="upd" data-hero>
            Last updated {updated}
          </p>
        </div>
      </section>
      <div className="art legal">
        <nav className="toc" aria-label="On this page">
          <span className="bar" aria-hidden="true" />
          <small>On this page</small>
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`}>
              {t.text}
            </a>
          ))}
        </nav>
        <article className="body" dangerouslySetInnerHTML={{ __html: body }} />
      </div>
    </InnerFx>
  );
}

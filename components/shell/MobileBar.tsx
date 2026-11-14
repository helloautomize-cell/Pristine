"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

export function MobileBar() {
  const path = usePathname();
  const [off, setOff] = useState(false);
  const [wa, setWa] = useState(`https://wa.me/${siteConfig.phone.whatsapp}`);

  useEffect(() => {
    const t = requestAnimationFrame(() =>
      setWa(waLink(document.title.split("|")[0].trim() || siteConfig.name)),
    );
    const onIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      setOff(!!t?.closest?.("input,textarea,select,[contenteditable=true]"));
    };
    const onOut = () => setOff(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  if (path === "/thank-you/") return null;

  return (
    <nav className={`mbar${off ? " off" : ""}`} aria-label="Quick actions">
      <Link href="/contact/#book" onClick={analytics.bookClick}>
        <Icon name="cal" size={20} />
        <span>Book</span>
      </Link>
      <a href={`tel:${siteConfig.phone.e164}`} onClick={analytics.callClick}>
        <Icon name="ph" size={20} />
        <span>Call</span>
      </a>
      <a href={wa} target="_blank" rel="noopener" onClick={analytics.whatsappClick}>
        <Icon name="wa" size={20} />
        <span>WhatsApp</span>
      </a>
    </nav>
  );
}

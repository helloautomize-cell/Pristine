"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  const [show, setShow] = useState(false);
  const [wa, setWa] = useState(`https://wa.me/${siteConfig.phone.whatsapp}`);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    const t = requestAnimationFrame(() => {
      setWa(waLink(document.title.split("|")[0].trim() || siteConfig.name));
      onScroll();
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <a
      className={`fwa${show ? " on" : ""}`}
      href={wa}
      target="_blank"
      rel="noopener"
      aria-label="Chat on WhatsApp"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      onClick={analytics.whatsappClick}
    >
      <Icon name="wa" size={26} />
    </a>
  );
}

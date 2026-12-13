"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import * as NavMenu from "@radix-ui/react-navigation-menu";
import { Icon, TreatmentIcon } from "@/components/icons/Icon";
import { BookButton } from "@/components/BookButton";

const MobileSheet = dynamic(
  () => import("./MobileSheet").then((m) => m.MobileSheet),
  { ssr: false },
);
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import type { NavData } from "@/lib/nav";

const ITEMS: { href: string; label: string; prefix?: boolean }[] = [
  { href: "/dr-divya-sahai/", label: "Dr. Divya" },
  { href: "/journal/", label: "Journal", prefix: true },
  { href: "/guides/", label: "Guides", prefix: true },
  { href: "/answers/", label: "Answers", prefix: true },
  { href: "/faq/", label: "FAQ" },
  { href: "/contact/", label: "Contact" },
];

export function Header({ nav }: { nav: NavData }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState("");
  const [sheet, setSheet] = useState(false);
  // The Dialog bundle hydrates on idle (or on first tap) so it stays out of
  // the critical path; the menu button works the moment it lands.
  const [sheetReady, setSheetReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSheetReady(true), 1600);
    return () => clearTimeout(t);
  }, []);
  const openRef = useRef({ menu: false, sheet: false });

  const navList = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0, on: false });

  const isActive = (href: string, prefix?: boolean) =>
    prefix ? path.startsWith(href) : path === href;
  const txActive = path.startsWith("/treatments");

  /* Pill indicator: sits under the hovered or focused item, else the active one. */
  const movePill = useCallback((el: HTMLElement | null) => {
    if (!el || !navList.current) {
      setPill((p) => ({ ...p, on: false }));
      return;
    }
    setPill({ x: el.offsetLeft, w: el.offsetWidth, on: true });
  }, []);
  const pillToActive = useCallback(() => {
    const el = navList.current?.querySelector<HTMLElement>(".navlink.on");
    movePill(el ?? null);
  }, [movePill]);

  useEffect(() => {
    openRef.current = { menu: menu !== "", sheet };
  }, [menu, sheet]);

  /* Close transient UI on navigation (render-adjusted state, no effect loop). */
  const [prevPath, setPrevPath] = useState(path);
  if (prevPath !== path) {
    setPrevPath(path);
    setMenu("");
    setSheet(false);
  }

  useEffect(() => {
    const t = requestAnimationFrame(pillToActive);
    return () => cancelAnimationFrame(t);
  }, [path, pillToActive]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const o = openRef.current;
      setHidden(y > last && y > 500 && !o.menu && !o.sheet);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const t = requestAnimationFrame(onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(t);
    };
  }, []);

  return (
    <header
      className={`top${scrolled ? " scrolled" : ""}${hidden ? " hide" : ""}${menu ? " menu-open" : ""}`}
    >
      <a href="#main" className="skip">
        Skip to content
      </a>
      <div className="wrap twrap">
        <Link href="/" className="tlogo" aria-label="Pristine Poliklinic, home">
          <Image
            src="/brand/pristine-logo-plum.svg"
            alt=""
            width={157}
            height={100}
            priority
          />
        </Link>

        <NavMenu.Root
          className="topnav"
          aria-label="Main"
          value={menu}
          onValueChange={setMenu}
          delayDuration={120}
        >
          <NavMenu.List
            className="nav"
            ref={navList}
            onMouseLeave={pillToActive}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) pillToActive();
            }}
          >
            <li aria-hidden="true" style={{ display: "contents" }}>
              <span
                className="pillbg"
                style={{
                  transform: `translateX(${pill.x}px)`,
                  width: pill.w,
                  opacity: pill.on ? 1 : 0,
                }}
              />
            </li>
            <NavMenu.Item value="treatments">
              <NavMenu.Trigger
                className={`navlink${txActive ? " on" : ""}`}
                aria-current={txActive ? "page" : undefined}
                onMouseEnter={(e) => movePill(e.currentTarget)}
                onFocus={(e) => movePill(e.currentTarget)}
              >
                Treatments
              </NavMenu.Trigger>
              <NavMenu.Content className="mega">
                <div className="mega-grid">
                  {nav.groups.map((g) => (
                    <div className="mega-col" key={g.slug}>
                      <NavMenu.Link asChild>
                        <Link href={`/treatments/${g.slug}/`} className="mega-eyebrow">
                          {g.name}
                        </Link>
                      </NavMenu.Link>
                      <ul>
                        {g.treatments.map((t) => (
                          <li key={t.slug}>
                            <NavMenu.Link asChild>
                              <Link href={`/treatments/${t.slug}/`}>
                                <TreatmentIcon name={t.icon} size={18} />
                                <span>{t.name}</span>
                              </Link>
                            </NavMenu.Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className="mega-doc">
                    <Image
                      src={nav.doctor.image}
                      alt=""
                      width={48}
                      height={48}
                      className="mega-doc-img"
                    />
                    <strong>{nav.doctor.name}</strong>
                    <span className="mega-doc-cred">{nav.doctor.credentials}</span>
                    <NavMenu.Link asChild>
                      <Link href={nav.doctor.href} className="mega-doc-link">
                        View profile
                        <Icon name="ar" size={14} />
                      </Link>
                    </NavMenu.Link>
                  </div>
                  <div className="mega-foot">
                    <NavMenu.Link asChild>
                      <Link href="/treatments/" className="mega-all">
                        All 17 treatments
                        <Icon name="ar" size={14} />
                      </Link>
                    </NavMenu.Link>
                  </div>
                </div>
              </NavMenu.Content>
            </NavMenu.Item>
            {ITEMS.map((i) => (
              <NavMenu.Item key={i.href}>
                <NavMenu.Link asChild active={isActive(i.href, i.prefix)}>
                  <Link
                    href={i.href}
                    className={`navlink${isActive(i.href, i.prefix) ? " on" : ""}`}
                    aria-current={isActive(i.href, i.prefix) ? "page" : undefined}
                    onMouseEnter={(e) => movePill(e.currentTarget)}
                    onFocus={(e) => movePill(e.currentTarget)}
                  >
                    {i.label}
                  </Link>
                </NavMenu.Link>
              </NavMenu.Item>
            ))}
          </NavMenu.List>
          <NavMenu.Viewport className="mega-vp" />
        </NavMenu.Root>

        <div className="topright">
          <div className="topcall">
            <a
              className="tph"
              href={`tel:${siteConfig.phone.e164}`}
              onClick={analytics.callClick}
            >
              {siteConfig.phone.display}
            </a>
            <a className="tem" href="tel:112">
              {siteConfig.emergencyLine}
            </a>
          </div>
          <BookButton />
          <button
            className="menubtn"
            type="button"
            aria-label="Open menu"
            aria-expanded={sheet}
            onClick={() => {
              setSheetReady(true);
              setSheet(true);
            }}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>

      {sheetReady ? (
        <MobileSheet open={sheet} onOpenChange={setSheet} nav={nav} />
      ) : null}
    </header>
  );
}

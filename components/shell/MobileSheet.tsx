"use client";

import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import * as Accordion from "@radix-ui/react-accordion";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/Button";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import type { NavData } from "@/lib/nav";

export function MobileSheet({
  open,
  onOpenChange,
  nav,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nav: NavData;
}) {
  const close = () => onOpenChange(false);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-ol" />
        <Dialog.Content className="sheet" aria-describedby={undefined}>
          <Dialog.Title className="vh">Menu</Dialog.Title>
          <div className="sheet-top">
            <Image
              src="/brand/pristine-logo-plum.svg"
              alt="Pristine Poliklinic"
              width={157}
              height={100}
              style={{ height: 44, width: "auto" }}
            />
            <Dialog.Close className="menubtn sheet-x" aria-label="Close menu">
              <Icon name="x" size={22} />
            </Dialog.Close>
          </div>

          <nav className="sheet-nav" aria-label="Site">
            <Accordion.Root type="multiple">
              {nav.groups.map((g) => (
                <Accordion.Item value={g.slug} key={g.slug} className="sheet-item">
                  <Accordion.Header className="sheet-acchead">
                    <Accordion.Trigger className="sheet-acc">
                      {g.name}
                      <Icon name="plus" size={16} />
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="sheet-links">
                    <Link href={`/treatments/${g.slug}/`} onClick={close}>
                      All {g.name.toLowerCase()}
                    </Link>
                    {g.treatments.map((t) => (
                      <Link key={t.slug} href={`/treatments/${t.slug}/`} onClick={close}>
                        {t.name}
                      </Link>
                    ))}
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </Accordion.Root>
            {[
              { href: "/dr-divya-sahai/", label: "Dr. Divya" },
              { href: "/journal/", label: "Journal" },
              { href: "/guides/", label: "Patient Guides" },
              { href: "/answers/", label: "Answers" },
              { href: "/faq/", label: "FAQ" },
              { href: "/contact/", label: "Contact" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="sheet-row" onClick={close}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="sheet-foot">
            <div className="row">
              <Button href="/contact/#book" onClick={close}>
                Book
              </Button>
              <a
                className="btn btn-ghost"
                href={`tel:${siteConfig.phone.e164}`}
                onClick={() => {
                  analytics.callClick();
                  close();
                }}
              >
                <Icon name="ph" size={18} />
                Call
              </a>
            </div>
            <p>Open daily, 11 am to 5 pm</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

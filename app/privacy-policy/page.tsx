import type { Metadata } from "next";
import { getLegal } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { legalGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { LegalPage } from "@/components/legal/LegalPage";

const legal = getLegal("privacy-policy");

export const metadata: Metadata = buildMetadata({
  path: "/privacy-policy/",
  title: legal.data.title,
  description: legal.data.description,
});

export default function Page() {
  return (
    <>
      <LegalPage legal={legal} />
      <JsonLd graph={legalGraph(legal.data)} />
    </>
  );
}

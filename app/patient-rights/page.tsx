import type { Metadata } from "next";
import { getLegal } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { legalGraph } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { LegalPage } from "@/components/legal/LegalPage";

const legal = getLegal("patient-rights");

export const metadata: Metadata = buildMetadata({
  path: "/patient-rights/",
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

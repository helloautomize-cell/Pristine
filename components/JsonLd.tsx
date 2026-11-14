import type { Graph } from "schema-dts";

/** One ld+json script per page holding a single @graph (docs/05). */
export function JsonLd({ graph }: { graph: Graph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

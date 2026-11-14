import type { TreatmentData } from "@/lib/content/schema";

export function Glance({
  items,
  stagger,
}: {
  items: TreatmentData["glance"];
  stagger?: boolean;
}) {
  return (
    <div className="glance" data-stagger={stagger ? "" : undefined}>
      {items.map((g, i) => (
        <div key={i}>
          <small>{g.label}</small>
          <b>{g.value}</b>
          <p>{g.note}</p>
        </div>
      ))}
    </div>
  );
}

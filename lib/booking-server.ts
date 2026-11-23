import { getTreatments } from "@/lib/content";
import { UNSURE } from "@/lib/booking";

/** Server-side booking helpers. Pulls in content, so server only. */

export type { BookingErrors, BookingValid, BookingValues } from "@/lib/booking";

/** Concern select: the unsure option first, then the 17 treatments by group. */
export function concernGroups(): { group: string; items: string[] }[] {
  const order = ["skin-care", "injectables", "laser", "hair-restoration"];
  const names = new Map<string, { name: string; items: string[] }>();
  for (const t of getTreatments()) {
    const g = names.get(t.data.group) ?? { name: t.data.groupName, items: [] };
    g.name = t.data.groupName;
    g.items.push(t.data.name);
    names.set(t.data.group, g);
  }
  return order
    .filter((k) => names.has(k))
    .map((k) => ({ group: names.get(k)!.name, items: names.get(k)!.items }));
}

export function isValidConcern(value: string): boolean {
  if (value === UNSURE) return true;
  return getTreatments().some((t) => t.data.name === value);
}

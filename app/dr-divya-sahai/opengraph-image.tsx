import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "Dr. Divya Sahai, Pristine Poliklinic, Jaipur";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({
    kicker: "Founder, Pristine Poliklinic",
    title: "Dr. Divya Sahai",
    sub: "MDS, FFAC. Cosmetic and maxillofacial surgeon.",
  });
}

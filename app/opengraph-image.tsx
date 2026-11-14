import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const alt = "Pristine Poliklinic, Tilak Nagar, Jaipur";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({
    kicker: "Skin, hair and facial aesthetics",
    title: "Skin, hair and face, thoughtfully.",
    sub: "Examination first, a written plan and cost, treatments by Dr. Divya Sahai.",
  });
}

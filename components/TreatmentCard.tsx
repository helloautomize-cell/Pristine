import Link from "next/link";
import { TreatmentIcon, Icon, type TreatmentIconName } from "@/components/icons/Icon";
import { CARD_LINES } from "@/lib/content/card-lines";
import type { TreatmentData } from "@/lib/content/schema";

export function TreatmentCard({ treatment }: { treatment: TreatmentData }) {
  return (
    <article className="tcard">
      <span className="ic">
        <TreatmentIcon name={treatment.icon as TreatmentIconName} size={30} />
      </span>
      <span className="grp">{treatment.groupName}</span>
      <h3>{treatment.name}</h3>
      <p>{CARD_LINES[treatment.slug]}</p>
      <div className="more">
        <Link href={`/treatments/${treatment.slug}/`}>Read the full guide</Link>
        <i aria-hidden="true">
          <Icon name="ar" size={18} />
        </i>
      </div>
    </article>
  );
}

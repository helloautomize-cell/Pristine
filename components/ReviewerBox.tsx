import Image from "next/image";
import { getDoctor } from "@/lib/content";

export function ReviewerBox({ lastReviewed }: { lastReviewed: string }) {
  const doctor = getDoctor().data;
  const date = new Date(lastReviewed + "T00:00:00");
  const display = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <div className="review">
      <Image
        src={doctor.images.avatar}
        alt=""
        width={64}
        height={64}
        style={{ objectPosition: "50% 15%" }}
      />
      <div>
        <b>
          Medically reviewed by {doctor.name}, {doctor.credentials}
        </b>
        <span>
          Last reviewed {display}. This page is for information and does not replace a
          consultation. Results vary from person to person.
        </span>
      </div>
    </div>
  );
}

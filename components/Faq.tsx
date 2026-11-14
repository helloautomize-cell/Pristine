import { Icon } from "@/components/icons/Icon";
import { ConfirmText } from "./ConfirmChip";
import type { FaqItem } from "@/lib/content/schema";

/** Native details accordions. Every answer is in the initial HTML. */
export function Faq({
  items,
  id,
  markFirst,
}: {
  items: FaqItem[];
  id?: string;
  markFirst?: boolean;
}) {
  return (
    <div id={id}>
      {items.map((f, i) => (
        <details className="qa" key={i}>
          <summary>
            <ConfirmText text={f.q} />
            <span className="pm" aria-hidden="true">
              <Icon name="plus" size={18} />
            </span>
          </summary>
          <div className="ans" {...(markFirst && i === 0 ? { "data-answer": "" } : {})}>
            <div>
              <p>
                <ConfirmText text={f.a} />
              </p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

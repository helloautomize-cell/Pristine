import { Crumbs } from "@/components/Crumbs";
import { Icon } from "@/components/icons/Icon";
import { LiveStatus } from "@/components/home/LiveStatus";
import { TLink } from "@/components/home/TLink";
import { siteConfig } from "@/lib/site-config";

/**
 * Doctor hero: a layered name plate. "Divya" sits behind the portrait and
 * "Sahai" (outlined) in front of it, so the cutout breaks the type.
 * Motion lives in DocV2Fx: letters rise and the portrait wipes up; on
 * scroll the two words part and the portrait settles.
 */
export function DocHero({
  answer,
  credentials,
  role,
  jobTitle,
}: {
  answer: string;
  credentials: string;
  role: string;
  jobTitle: string;
}) {
  const split = (w: string) =>
    [...w].map((ch, i) => (
      <span className="ch" key={i}>
        {ch}
      </span>
    ));

  return (
    <section className="dx-hero" aria-labelledby="h1" id="dxHero">
      <div className="dx-hero-top">
        <Crumbs items={[{ label: "Dr. Divya Sahai" }]} />
        <p className="dx-hero-kicker" data-dxh>
          <i /> {role}
        </p>
      </div>

      <div className="dx-stage">
        <h1 className="dx-name" id="h1">
          <span className="dx-w dx-w1" aria-hidden="true">
            <span className="ch dx-dr">Dr.</span>
            {split("Divya")}
          </span>
          <span className="dx-w dx-w2" aria-hidden="true">
            {split("Sahai")}
          </span>
          <span className="vh">Dr. Divya Sahai, {jobTitle} in Jaipur</span>
        </h1>

        <figure className="dx-por">
          <img
            src="/images/doctor/dr-divya-sahai-coat-cutout.webp"
            alt="Dr. Divya Sahai in a white coat"
            width={801}
            height={1445}
            fetchPriority="high"
          />
        </figure>
      </div>

      <div className="dx-hero-foot">
        <div className="dx-hero-lede">
          <p className="dx-surg" data-dxh>
            <span className="serif">Surgeon first.</span> Then everything else.
          </p>
          <p className="dx-ans" data-dxh data-answer>
            {answer}
          </p>
          <div className="dx-acts" data-dxh>
            <TLink href="/contact/#book" event="book" className="btn btn-lav">
              Book with Dr. Divya
              <span className="ar">
                <Icon name="ar" size={18} />
              </span>
            </TLink>
            <a className="dx-link" href="#story">
              Read her story
            </a>
          </div>
        </div>

        <aside className="dx-card" data-dxh aria-label="At a glance">
          <div className="dx-card-h">
            <span>
              <LiveStatus variant="hero" />
            </span>
          </div>
          <dl>
            <div>
              <dt>Degrees</dt>
              <dd>{credentials}</dd>
            </div>
            <div>
              <dt>Practice</dt>
              <dd>{jobTitle}</dd>
            </div>
            <div>
              <dt>Every visit</dt>
              <dd>Examined by her, every time</dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd>
                <a
                  className="dx-soc"
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener"
                >
                  <Icon name="in" size={15} />
                  LinkedIn
                </a>
              </dd>
            </div>
          </dl>
        </aside>
      </div>

    </section>
  );
}

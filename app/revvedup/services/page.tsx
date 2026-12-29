import type { Metadata } from "next";
import { metadata as standard } from "@/app/services/page";
import { ServiceList, servicesIntro } from "@/components/service-list";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";
import { business } from "@/data/business";

export const metadata: Metadata = { ...standard, robots: { index: false, follow: false } };

/** The RevvedUp Services page: the same page as /services, with a shallow film on top so the list stays in view. */
export default function RevvedUpServicesPage() {
  return (
    <>
      <div className="film-hero film-service film-shallow on-dark">
        <Film name="overview" still={<Still name="overview" />} />
        <section className="wrap service-copy">
          <p className="eyebrow">{servicesIntro.eyebrow}</p>
          <h1>{servicesIntro.title}</h1>
          <p className="tagline">{business.intro}</p>
        </section>
      </div>
      <ServiceList />
    </>
  );
}

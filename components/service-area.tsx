import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { ServiceMap } from "@/components/service-map";

/** The whole page, shared with the RevvedUp version, which only lights the counties up in turn. */
export function ServiceArea({ tour }: { tour?: boolean }) {
  return (
    <div className={tour ? "area-tour" : undefined}>
      <PageIntro eyebrow="Service area" title="Six counties along the Panhandle." lead="Associations, property professionals and businesses across Northwest Florida." />
      <section className="wrap section on-dark" style={{ paddingTop: 8 }}>
        <ServiceMap tour={tour} />
        <div className="hero-actions" style={{ marginTop: 32, justifyContent: "center" }}>
          <Link href="/consult" className="btn btn-sage">Request a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}

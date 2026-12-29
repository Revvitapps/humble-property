import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevvLink } from "@/components/revv-switch";
import { services } from "@/data/services";

export const servicesIntro = { eyebrow: "Our services", title: "Practical help, for boards and businesses." };

/** The six services, shared by the standard and the RevvedUp Services page. */
export function ServiceList() {
  return (
    <section className="wrap section on-light">
      <ul className="service-list">
        {services.map((s) => (
          <li key={s.slug}>
            <RevvLink href={`/services/${s.slug}`} className="service-row">
              <span className="num">{s.number}</span>
              <h2 style={{ fontSize: "clamp(22px, 3.2vw, 38px)" }}>{s.title}</h2>
              <ArrowRight size={24} aria-hidden="true" />
              <p>{s.short}</p>
            </RevvLink>
          </li>
        ))}
      </ul>
      <div className="hero-actions center-desk" style={{ marginTop: 32, justifyContent: "center" }}>
        <Link href="/consult" className="btn btn-navy">Not sure which? Book a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

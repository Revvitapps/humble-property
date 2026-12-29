import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { Fact } from "@/components/placeholder";
import { RevvLink } from "@/components/revv-switch";
import { business } from "@/data/business";
import { services, type Service } from "@/data/services";
import { getTeamMember } from "@/data/team";

/** The words over the picture on a service page: the same in the standard and the RevvedUp version. */
export function ServiceHeroCopy({ service, action }: { service: Service; action?: React.ReactNode }) {
  return (
    <>
      <p className="eyebrow" style={{ color: "var(--glow)" }}>Service {service.number} · {service.forWho}</p>
      <h1 style={{ fontSize: "clamp(36px, 6.6vw, 84px)", maxWidth: "18ch" }}>{service.title}</h1>
      <p className="tagline">{service.short}</p>
      <div className="hero-actions">
        {action}
        <Link href={`/consult?service=${service.slug}`} className={action ? "btn btn-ghost" : "btn btn-sage"}>Book a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
        {service.slug === "technology-systems" ? <RevvLink href="/software" className="btn btn-ghost">See the software</RevvLink> : null}
        <a href={business.phoneHref} className="btn btn-ghost"><Phone size={18} aria-hidden="true" /> Call</a>
      </div>
    </>
  );
}

/** Everything on a service page below the picture. */
export function ServiceDetails({ service }: { service: Service }) {
  const people = service.team.map(getTeamMember).filter((m) => m !== undefined);
  const others = services.filter((s) => s.slug !== service.slug);
  return (
    <>
      <section className="wrap section on-light">
        <div className="grid-2">
          <div className="card">
            <p className="eyebrow">How it starts</p>
            <ol className="prose" style={{ marginTop: 14, paddingLeft: 22, display: "grid", gap: 10 }}>
              <li><strong>Free consultation.</strong> {business.consultOffer}</li>
              <li><strong>Scope and price.</strong> <Fact value={service.pricing} /></li>
              <li><strong>What’s included.</strong> <Fact value={service.included} /></li>
            </ol>
          </div>
          <div className="card">
            <p className="eyebrow">Who you’ll work with</p>
            <div className="mini-team" style={{ marginTop: 14 }}>
              {people.map((m) => (
                <Link key={m.slug} href={`/team#${m.slug}`} className="mini-member">
                  <Image src={m.photo} alt="" width={44} height={44} />
                  <span>
                    <strong style={{ display: "block" }}>{m.name}</strong>
                    <span className="muted" style={{ fontSize: 14 }}>{m.role}</span>
                  </span>
                </Link>
              ))}
            </div>
            <p className="muted" style={{ marginTop: 16, fontSize: 15 }}>
              Serving {business.counties.join(", ")} counties.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section on-light" style={{ paddingTop: 0 }}>
        <p className="eyebrow">Other services</p>
        <ul className="service-list" style={{ marginTop: 16 }}>
          {others.map((s) => (
            <li key={s.slug}>
              <RevvLink href={`/services/${s.slug}`} className="service-row">
                <span className="num">{s.number}</span>
                <h2 style={{ fontSize: "clamp(20px, 2.6vw, 30px)" }}>{s.title}</h2>
                <ArrowRight size={22} aria-hidden="true" />
              </RevvLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

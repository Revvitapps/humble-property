import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { RevvLink } from "@/components/revv-switch";
import { business } from "@/data/business";
import { services } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services",
  description: "Community association consulting, remote administrative support, interim management, business operations, pool and property, and technology consulting in Northwest Florida.",
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro eyebrow="Our services" title="Practical help, for boards and businesses." lead={business.intro} />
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
    </>
  );
}

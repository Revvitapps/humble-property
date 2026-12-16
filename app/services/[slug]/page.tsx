import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Phone } from "lucide-react";
import { Photo } from "@/components/photo";
import { Fact } from "@/components/placeholder";
import { business } from "@/data/business";
import { getService, services } from "@/data/services";
import { getTeamMember } from "@/data/team";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` } } : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const people = service.team.map(getTeamMember).filter((m) => m !== undefined);
  const others = services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <section className="hero">
        <div className="hero-photo"><Photo src={service.photo} alt="" preload /></div>
        <div className="hero-inner wrap" style={{ minHeight: "min(62svh, 620px)" }}>
          <p className="eyebrow" style={{ color: "var(--glow)" }}>Service {service.number} · {service.forWho}</p>
          <h1 style={{ fontSize: "clamp(36px, 6.6vw, 84px)", maxWidth: "18ch" }}>{service.title}</h1>
          <p className="tagline">{service.short}</p>
          <div className="hero-actions">
            <Link href={`/consult?service=${service.slug}`} className="btn btn-sage">Book a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
            {service.slug === "technology-systems" ? <Link href="/software" className="btn btn-ghost">See the software</Link> : null}
            <a href={business.phoneHref} className="btn btn-ghost"><Phone size={18} aria-hidden="true" /> Call</a>
          </div>
        </div>
      </section>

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
              <Link href={`/services/${s.slug}`} className="service-row">
                <span className="num">{s.number}</span>
                <h2 style={{ fontSize: "clamp(20px, 2.6vw, 30px)" }}>{s.title}</h2>
                <ArrowRight size={22} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Phone } from "lucide-react";
import { Photo } from "@/components/photo";
import { NeedPicker } from "@/components/need-picker";
import { business, stats } from "@/data/business";
import { services } from "@/data/services";
import { team } from "@/data/team";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const april = team[0];
  return (
    <>
      <section className="hero">
        <div className="hero-photo">
          <Photo src="/photos/coast-aerial.jpg" alt="" preload />
        </div>
        <div className="hero-inner wrap">
          <p className="eyebrow" style={{ color: "var(--glow)" }}>Northwest Florida · Founded by {business.founder.name}, LCAM</p>
          <h1>{business.headline}</h1>
          <p className="tagline">{business.tagline}</p>
          <div className="hero-actions">
            <Link href="/consult" className="btn btn-sage">
              Book a free consultation <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href={business.phoneHref} className="btn btn-ghost">
              <Phone size={18} aria-hidden="true" /> {business.phone}
            </a>
          </div>
        </div>
      </section>

      <section className="on-dark wrap" aria-label="By the numbers" style={{ paddingBottom: 72 }}>
        <div className="ledger">
          {stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ marginTop: -40, position: "relative" }}>
        <NeedPicker services={services} />
      </section>

      <section className="wrap section on-light">
        <div className="founder">
          <div className="founder-photo">
            <Photo src={april.photo} alt={`${april.name}, ${april.role}`} sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div>
            <p className="eyebrow">Founded by {april.name}</p>
            <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", marginTop: 12 }}>Experience you can trust.</h2>
            <p style={{ marginTop: 18, fontSize: 19, maxWidth: "52ch" }}>
              A Florida Licensed Community Association Manager (LCAM) and Certified Pool Operator (CPO), {business.name} provides practical, personalized support for associations, property professionals, and businesses.
            </p>
            <ul className="creds">
              {business.founder.credentials.map((c) => (
                <li key={c}><BadgeCheck size={18} aria-hidden="true" /> {c}</li>
              ))}
              <li><BadgeCheck size={18} aria-hidden="true" /> {business.founder.years} years of experience</li>
            </ul>
            <div className="hero-actions" style={{ marginTop: 24 }}>
              <Link href="/team" className="btn btn-navy">Meet the team</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section on-light" style={{ paddingTop: 0 }}>
        <p className="eyebrow">Our services</p>
        <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", margin: "12px 0 28px" }}>Six ways we help.</h2>
        <ul className="service-list">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="service-row">
                <span className="num">{s.number}</span>
                <h3>{s.title}</h3>
                <ArrowRight size={24} aria-hidden="true" />
                <p>{s.short}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-dark wrap section offset-end">
        <p className="eyebrow">Get in touch for your association</p>
        <h2 style={{ fontSize: "clamp(34px, 6vw, 80px)", color: "var(--sage)", margin: "14px 0 18px", maxWidth: "16ch" }}>
          {business.consultOffer}
        </h2>
        <p className="muted" style={{ maxWidth: "52ch" }}>
          Serving {business.counties.slice(0, -1).join(", ")} and {business.counties.at(-1)} counties.
        </p>
        <div className="hero-actions" style={{ marginTop: 26 }}>
          <Link href="/consult" className="btn btn-sage">Request a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
          <Link href="/service-area" className="btn btn-ghost">See the service area</Link>
        </div>
      </section>
    </>
  );
}

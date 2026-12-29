"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Photo } from "./photo";
import { RevvLink } from "@/components/revv-switch";
import { business } from "@/data/business";
import type { Service } from "@/data/services";
import type { TeamMember } from "@/data/team";

/**
 * The home hero, uncovered when the intro clears away (design direction C, "Front desk"): one question, six gaps to
 * tick, and a card that turns the ticks into the matching services and a free
 * consultation that arrives already filled in. Layout, sizes and timings come
 * from docs/design/DESIGN.md.
 */
export function PropertyCheck({ services, lead, report }: { services: Service[]; lead: TeamMember; /** RevvedUp: the ticks lead to the property report first. */ report?: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = services.filter((s) => picked.includes(s.slug));
  const n = chosen.length;
  const toggle = (slug: string) =>
    setPicked((now) => (now.includes(slug) ? now.filter((x) => x !== slug) : [...now, slug]));
  const slugs = chosen.map((s) => s.slug).join(",");
  const href = !n ? "/consult" : report ? `/revvedup/report?gaps=${slugs}` : `/consult?service=${slugs}`;
  const cta = n && report ? "Build my property report" : n === 0 ? "Request a free consultation" : n === 1 ? `Send this gap to ${lead.name.split(" ")[0]}` : `Send these ${n} gaps to ${lead.name.split(" ")[0]}`;

  return (
    <section className="check wrap" id="property-check">
      <div className="check-ask">
        <p className="eyebrow eyebrow-deep">For owners and boards in Northwest Florida</p>
        <h1>Is your property working as hard as you are?</h1>
        <p className="check-lede">When most of the building is rented most of the year, the gaps show up in season. Tick what yours is missing.</p>
        <ul className="gaps">
          {services.map((s) => {
            const on = picked.includes(s.slug);
            return (
              <li key={s.slug}>
                <button type="button" className="gap" aria-pressed={on} aria-controls="check-result" onClick={() => toggle(s.slug)}>
                  <span className="gap-box" aria-hidden="true">{on ? <Check size={16} strokeWidth={3} /> : null}</span>
                  <span>{s.gap}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="check-card on-dark" aria-label="Your property check">
        <div className="check-photo"><Photo src="/photos/gated-entry.jpg" alt="" sizes="(min-width: 900px) 520px, 100vw" preload /></div>
        <div className="check-body">
          <p className="eyebrow">Your property check</p>
          <div id="check-result" aria-live="polite">
            <h2>{n === 0 ? "Nothing missing? Let’s make sure." : n === 1 ? "1 gap we can close" : `${n} gaps we can close`}</h2>
            {n > 0 && (
              <ul className="check-list">
                {chosen.map((s) => (
                  <li key={s.slug}>
                    <span className="num">{s.number}</span>
                    <div>
                      <RevvLink href={`/services/${s.slug}`}>{s.title}</RevvLink>
                      <p>{s.short}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link href={href} className="btn btn-sage check-cta">{cta} <ArrowRight size={18} aria-hidden="true" /></Link>
          <p className="check-note">{business.consultOffer}</p>
          <div className="check-lead">
            <span className="check-face"><Photo src={lead.photo} alt="" sizes="48px" /></span>
            <p><strong>{lead.name}</strong>, {lead.role}<br /><span>Florida LCAM · {business.founder.years} years of experience</span></p>
          </div>
        </div>
      </aside>

      {n > 0 && (
        <div className="check-dock on-dark">
          <strong>{n === 1 ? "1 gap we can close" : `${n} gaps we can close`}</strong>
          <Link href={href} className="btn btn-sage">{report ? "Build my report" : `Send to ${lead.name.split(" ")[0]}`} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      )}
    </section>
  );
}

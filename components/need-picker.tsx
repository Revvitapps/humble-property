"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronRight, Phone } from "lucide-react";
import { Photo } from "./photo";
import { business } from "@/data/business";
import type { Service } from "@/data/services";

/**
 * The home screen's one question. Each answer is a real problem a board or
 * owner has; tapping it raises the matching service with a direct route to
 * the free consultation, already filled in.
 */
export function NeedPicker({ services }: { services: Service[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const service = services.find((s) => s.slug === picked);

  return (
    <div className="ask-panel on-light">
      <p className="eyebrow">Start here</p>
      <h2 style={{ marginTop: 10 }}>What do you need?</h2>
      <ul className="needs">
        {services.map((s) => (
          <li key={s.slug}>
            <button
              type="button"
              className="need"
              aria-pressed={picked === s.slug}
              aria-controls="need-answer"
              onClick={() => setPicked(picked === s.slug ? null : s.slug)}
            >
              <span>
                <span className="need-num">{s.number}</span>
                {s.need}
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div id="need-answer" aria-live="polite">
        {service ? (
          <article className="answer on-dark" key={service.slug}>
            <div className="answer-photo">
              <Photo src={service.photo} alt="" sizes="(min-width: 820px) 50vw, 100vw" />
            </div>
            <div className="answer-body">
              <p className="eyebrow">{service.forWho}</p>
              <h3>{service.title}</h3>
              <p>{service.short}</p>
              <div className="hero-actions">
                <Link href={`/consult?service=${service.slug}`} className="btn btn-sage">
                  Book a free consultation <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href={`/services/${service.slug}`} className="btn btn-ghost">
                  How it works
                </Link>
              </div>
            </div>
          </article>
        ) : (
          <p className="muted" style={{ marginTop: 18 }}>
            Not sure? <a href={business.phoneHref} style={{ fontWeight: 700 }}><Phone size={15} style={{ display: "inline", verticalAlign: "-2px" }} aria-hidden="true" /> Call {business.phone}</a> and talk it through.
          </p>
        )}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Phone } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { Fact } from "@/components/placeholder";
import { Photo } from "@/components/photo";
import { business } from "@/data/business";
import { software } from "@/data/software";
import { team } from "@/data/team";

export const metadata: Metadata = {
  alternates: { canonical: "/software" },
  title: "Property management software",
  description: "See association and property management software in one system, with a walkthrough from a Florida Licensed Community Association Manager.",
};

const consult = "/consult?service=technology-systems";

export default function SoftwarePage() {
  const april = team[0];
  return (
    <>
      <PageIntro eyebrow={software.eyebrow} title={software.title} lead={software.lead}>
        <div className="hero-actions" style={{ marginTop: 26, justifyContent: "center" }}>
          <Link href={consult} className="btn btn-sage">Ask for a walkthrough <ArrowRight size={18} aria-hidden="true" /></Link>
          <a href={business.phoneHref} className="btn btn-ghost"><Phone size={18} aria-hidden="true" /> Call</a>
        </div>
      </PageIntro>

      <section className="wrap on-dark film-band" aria-labelledby="film-h">
        <h2 id="film-h" className="sr-only">Watch: {software.film.seconds} seconds</h2>
        <figure className="film">
          <video controls playsInline preload="none" poster={software.film.poster} width={1920} height={1080} aria-describedby="film-transcript">
            <source src={software.film.src} type="video/mp4" />
          </video>
          <figcaption>
            <details>
              <summary>Read what the film says ({software.film.seconds} seconds, no sound)</summary>
              <ol id="film-transcript">
                {software.film.transcript.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </details>
          </figcaption>
        </figure>
        {!software.confirmedByClient && (
          <p className="film-note"><span className="placeholder">[TO CONFIRM: Revvit wording and film, for April to check before launch]</span></p>
        )}
      </section>

      <section className="wrap section on-light" aria-labelledby="modules-h">
        <p className="eyebrow center-desk">What it covers</p>
        <h2 id="modules-h" className="funnel-h center-desk">Everything the office touches, in one system.</h2>
        <ul className="modules">
          {software.modules.map((m, i) => (
            <li key={m.title} className="card">
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section on-light" style={{ paddingTop: 0 }}>
        <div className="founder">
          <div className="founder-photo">
            <Photo src={april.photo} alt={`${april.name}, ${april.role}`} sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div>
            <p className="eyebrow">Who walks you through it</p>
            <h2 className="funnel-h" style={{ marginTop: 12 }}>{software.builtBy}</h2>
            <p style={{ marginTop: 18, fontSize: 19, maxWidth: "52ch" }}>
              Your walkthrough is with {april.name}, who has spent {business.founder.years} years on the manager’s side of the desk.
            </p>
            <ul className="creds">
              {business.founder.credentials.map((c) => (
                <li key={c}><BadgeCheck size={18} aria-hidden="true" /> {c}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap section on-light" style={{ paddingTop: 0 }} aria-labelledby="steps-h">
        <p className="eyebrow center-desk">How it starts</p>
        <h2 id="steps-h" className="funnel-h center-desk">It starts with a free consultation.</h2>
        <ol className="funnel-steps">
          {software.steps.map((s, i) => (
            <li key={s.title} className="card">
              <span className="num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p><Fact value={s.body} /></p>
            </li>
          ))}
        </ol>
        <ul className="funnel-confirm">
          {software.toConfirm.map((t) => <li key={t}><Fact value={t} /></li>)}
        </ul>
      </section>

      <section className="on-dark wrap section center-desk">
        <p className="eyebrow">See it for your association</p>
        <h2 style={{ fontSize: "clamp(34px, 6vw, 80px)", color: "var(--sage)", marginBlock: "14px 18px", maxWidth: "16ch" }}>
          {business.consultOffer}
        </h2>
        <div className="hero-actions" style={{ marginTop: 26 }}>
          <Link href={consult} className="btn btn-sage">Ask for a walkthrough <ArrowRight size={18} aria-hidden="true" /></Link>
          <Link href="/" className="btn btn-ghost">Check your property first</Link>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Phone } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { Fact } from "@/components/placeholder";
import { business } from "@/data/business";
import { software } from "@/data/software";
import { team } from "@/data/team";

export const metadata: Metadata = {
  alternates: { canonical: "/software" },
  title: "Property management software",
  description: "Bookings, cleaning, maintenance and owner statements in one system. See it on a free consultation with Humble Property Integrity Group.",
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
          <video controls playsInline preload="none" poster={software.film.poster} width={software.film.width} height={software.film.height} aria-describedby="film-transcript">
            <source src={software.film.src} type="video/mp4" />
          </video>
          <figcaption>
            <details>
              <summary>What the demo shows ({software.film.seconds} seconds, no sound)</summary>
              <ol id="film-transcript">
                {software.film.transcript.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </details>
          </figcaption>
        </figure>
        {!software.confirmedByClient && (
          <p className="film-note"><span className="placeholder">[TO CONFIRM: Revv Stay is Revvit’s software, shown with demo data. Wording and demo for April to approve before launch]</span></p>
        )}
      </section>

      <section className="wrap section on-light" aria-labelledby="modules-h">
        <p className="eyebrow center-desk">What it covers</p>
        <h2 id="modules-h" className="funnel-h center-desk">Six jobs, one system.</h2>
        <p className="center-desk funnel-sub">{software.product}</p>
        <ul className="modules">
          {software.modules.map((m, i) => (
            <li key={m.title} className="card module">
              <div className="module-shot">
                <Image src={m.image} alt={`Revv Stay ${m.title} screen, with demo data`} width={1600} height={1000} sizes="(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw" />
              </div>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section on-light" style={{ paddingTop: 0 }}>
        <div className="founder">
          <div className="phones">
            {software.phone.map((ph) => (
              <div key={ph.image} className="phone-shot"><Image src={ph.image} alt={ph.alt} width={780} height={1688} sizes="(min-width: 900px) 240px, 44vw" /></div>
            ))}
          </div>
          <div>
            <p className="eyebrow">On the phone too</p>
            <h2 className="funnel-h" style={{ marginTop: 12 }}>The same day, in your pocket.</h2>
            <p style={{ marginTop: 18, fontSize: 19, maxWidth: "52ch" }}>
              It installs like an app, so the person on site sees the same list as the office. Your consultation is with {april.name}, {business.founder.title}.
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

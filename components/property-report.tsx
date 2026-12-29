"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Mail } from "lucide-react";
import { business } from "@/data/business";
import { marketNotes } from "@/data/market";
import { asksFor, buildReport, cleanAnswers, consultHref, orgTypes, places, type ReportAnswers } from "@/data/report";
import { services } from "@/data/services";
import { upsertContact } from "@/lib/pipeline";
import { RevvLink } from "./revv-switch";

type Preview = Record<"visitor" | "team", { subject: string; html: string }>;
type Outcome = { sent: true; email: string } | { sent: false; preview: Preview };

/**
 * Where the RevvedUp property check ends: three quick taps, then a report made
 * of the visitor's own answers. Every line in it comes from the site's data
 * (data/report.ts). The answers live in the address, so a reload or a shared
 * link shows the same report; names and emails never do.
 */
export function PropertyReport() {
  const [answers, setAnswers] = useState<ReportAnswers | null>(null);
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const first = cleanAnswers({ gaps: q.get("gaps")?.split(","), who: q.get("who"), place: q.get("place"), open: q.getAll("open") });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers(first);
    if (q.has("done") && first.who && first.place) setStep(3);
  }, []);
  useEffect(() => { if (moved.current) { heading.current?.focus(); window.scrollTo({ top: 0 }); } }, [step]);

  const go = (to: number, now = answers) => {
    if (!now) return;
    moved.current = true;
    setAnswers(now);
    setStep(to);
    const q = new URLSearchParams({ gaps: now.gaps.join(",") });
    if (now.who) q.set("who", now.who);
    if (now.place) q.set("place", now.place);
    now.open.forEach((x) => q.append("open", x));
    if (to === 3) q.set("done", "1");
    window.history.replaceState(null, "", `?${q}`);
  };

  if (!answers || !answers.gaps.length) {
    return (
      <div className="report-steps">
        <h1>Your property report</h1>
        <p>{answers ? "Tick what your property is missing first, and the report builds itself from there." : "Reading your answers."}</p>
        {answers ? <RevvLink href="/" className="btn btn-sage">Start the property check <ArrowRight size={18} aria-hidden="true" /></RevvLink> : null}
      </div>
    );
  }

  if (step === 3) return <Report answers={answers} heading={heading} onBack={() => go(2)} />;

  const asks = answers.gaps.flatMap((slug) => asksFor(slug));
  const flip = (q: string) => setAnswers({ ...answers, open: answers.open.includes(q) ? answers.open.filter((x) => x !== q) : [...answers.open, q] });
  return (
    <div className="report-steps">
      <div className="steps" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} data-on={i <= step} />)}</div>
      <p className="eyebrow">Your property report, step {step + 1} of 3</p>
      <h1 ref={heading} tabIndex={-1}>{["Who are you?", "Where is it?", "Which of these has no clear answer today?"][step]}</h1>
      {step < 2 ? (
        <ul className="report-choices">
          {(step === 0 ? orgTypes : places).map((x) => {
            const on = x === (step === 0 ? answers.who : answers.place);
            return (
              <li key={x}>
                <button type="button" className="gap" aria-pressed={on} onClick={() => go(step + 1, step === 0 ? { ...answers, who: x } : { ...answers, place: x })}>
                  <span>{x}</span><ArrowRight size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="report-choices">
          {asks.map((q) => (
            <li key={q}>
              <button type="button" className="gap" aria-pressed={answers.open.includes(q)} onClick={() => flip(q)}>
                <span className="gap-box" aria-hidden="true">{answers.open.includes(q) ? <Check size={16} strokeWidth={3} /> : null}</span>
                <span>{q}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="hero-actions">
        {step > 0
          ? <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>
          : <RevvLink href="/" className="btn btn-ghost"><ArrowLeft size={18} aria-hidden="true" /> Back</RevvLink>}
        {step === 2 ? <button type="button" className="btn btn-sage" onClick={() => go(3)}>Show my report <ArrowRight size={18} aria-hidden="true" /></button> : null}
      </div>
    </div>
  );
}

function Report({ answers, heading, onBack }: { answers: ReportAnswers; heading: React.RefObject<HTMLHeadingElement | null>; onBack: () => void }) {
  const { items, rules } = buildReport(answers);
  const [property, setProperty] = useState("");
  return (
    <article className="report-sheet on-light">
      <header className="report-top on-dark">
        <Image src="/brand/hpig-logo.png" alt="" width={84} height={74} />
        <div>
          <p className="eyebrow">Property report</p>
          <h1 ref={heading} tabIndex={-1}>{property || answers.who}</h1>
          <p>{answers.place}</p>
        </div>
        <dl>
          <div><dd>{items.length}</dd><dt>{items.length === 1 ? "gap to close" : "gaps to close"}</dt></div>
          <div><dd>{answers.open.length}</dd><dt>{answers.open.length === 1 ? "question with no clear answer" : "questions with no clear answer"}</dt></div>
        </dl>
      </header>

      <ol className="report-items">
        {items.map(({ service, open, people }) => (
          <li key={service.slug}>
            <div>
              <span className="num">{service.number}</span>
              <h2>{service.gap}</h2>
              {open.length ? <><p className="report-open">No clear answer today</p><ul>{open.map((q) => <li key={q}>{q}</li>)}</ul></> : null}
            </div>
            <div>
              <p className="eyebrow">Who can help</p>
              <h3><RevvLink href={`/services/${service.slug}`}>{service.title}</RevvLink></h3>
              <p>{service.short}</p>
              <div className="report-people">
                {people.map((m) => (
                  <span key={m.slug}><Image src={m.photo} alt="" width={40} height={40} /><span><strong>{m.name}</strong><br />{m.role}</span></span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>

      {rules.length ? (
        <section className="report-rules">
          <h2>Florida rules to ask about</h2>
          {!marketNotes.confirmedByClient && <p><span className="placeholder">[TO CONFIRM: Revvit research, for April to check before launch]</span></p>}
          <ul>{rules.map((r) => <li key={r.title}><h3>{r.title}</h3><p>{r.body}</p><small>{r.source}</small></li>)}</ul>
        </section>
      ) : null}

      <section className="report-next on-dark">
        <div>
          <h2>Go through it with April.</h2>
          <p>{business.consultOffer} Your answers go with you.</p>
          <Link href={consultHref(answers)} className="btn btn-sage">Request a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <EmailReport answers={answers} property={property} onProperty={setProperty} />
      </section>
      <p className="report-back"><button type="button" className="btn btn-ghost" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" /> Change my answers</button></p>
    </article>
  );
}

function EmailReport({ answers, property, onProperty }: { answers: ReportAnswers; property: string; onProperty: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [show, setShow] = useState<keyof Preview>("visitor");
  const id = useRef("");
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (outcome) result.current?.focus(); }, [outcome]);

  // onSubmit, not a form action: an action empties the fields afterwards, also when something needs fixing.
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim(), email = String(form.get("email") ?? "").trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return setError("Please add your name and a working email.");
    setError("");
    setBusy(true);
    id.current ||= crypto.randomUUID?.() ?? String(Date.now()); // the same request keeps its id, so a retry never sends twice
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...answers, id: id.current, name, email, property }) });
      const said = await res.json();
      if (res.status === 422) setError("Please check your name, property name and email. Web addresses can’t go in the names.");
      else if (!res.ok) throw new Error();
      else {
        setOutcome(said.sent ? { sent: true, email } : { sent: false, preview: said.preview });
        void upsertContact({ id: id.current, source: "report", name, email, organization: property || undefined, orgType: answers.who, county: answers.place, services: answers.gaps.map((g) => services.find((s) => s.slug === g)?.title ?? g), message: answers.open.length ? `No clear answer today: ${answers.open.join(" ")}` : undefined });
      }
    } catch {
      setError(`That didn’t go through. The report is still here, or call ${business.phone}.`);
    }
    setBusy(false);
  };

  if (outcome?.sent) return <div className="report-mail"><h2 ref={result} tabIndex={-1}>Sent to {outcome.email}.</h2><p>April’s team has a copy too.</p></div>;
  if (outcome) {
    const mail = outcome.preview[show];
    return (
      <div className="report-mail report-preview">
        <h2 ref={result} tabIndex={-1}>The two emails this sends</h2>
        <p><span className="placeholder">Preview only: nothing was sent.</span></p>
        <div className="report-tabs">
          {(["visitor", "team"] as const).map((k) => <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}>{k === "visitor" ? "To the visitor" : "To April’s team"}</button>)}
        </div>
        <p className="report-subject"><Mail size={16} aria-hidden="true" /> {mail.subject}</p>
        <iframe key={show} title={show === "visitor" ? "Email to the visitor" : "Email to April’s team"} srcDoc={mail.html} sandbox="" tabIndex={0} />
      </div>
    );
  }
  return (
    <form onSubmit={send} className="report-mail" noValidate>
      <h2>Email me this report</h2>
      <div className="field"><label htmlFor="r-name">Your name</label><input id="r-name" name="name" autoComplete="name" maxLength={80} required /></div>
      <div className="field"><label htmlFor="r-email">Email</label><input id="r-email" name="email" type="email" autoComplete="email" maxLength={200} required /></div>
      <div className="field"><label htmlFor="r-property">Property name (optional)</label><input id="r-property" value={property} onChange={(e) => onProperty(e.target.value)} autoComplete="organization" maxLength={100} /></div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button type="submit" className="btn btn-sage" disabled={busy}><Mail size={18} aria-hidden="true" /> {busy ? "Working…" : "Email my report"}</button>
      <p className="check-note">April’s team gets a copy so they can help.</p>
    </form>
  );
}

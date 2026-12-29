"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check, Phone, Send } from "lucide-react";
import { business } from "@/data/business";
import { orgTypes, places } from "@/data/report";
import { services } from "@/data/services";
import { readRequests, upsertContact, type Contact } from "@/lib/pipeline";
import { Fact } from "./placeholder";

const urgencies = ["This week", "This month", "Just exploring"];
const steps = ["Who you are", "What you need", "Where", "How to reach you"];

/**
 * The centre-tab flow: four short steps to a free consultation request.
 * The last step asks for the same fields as the current Wix contact form.
 */
export function ConsultForm() {
  // ?service=<slug> pre-ticks a service. Read on the client so the form itself is prerendered.
  const search = useSyncExternalStore(() => () => {}, () => window.location.search, () => "");
  const query = new URLSearchParams(search);
  const preset = query.get("service");
  const [step, setStep] = useState(0);
  const [toldOrg, setOrgType] = useState<string | null>(null);
  const orgType = toldOrg ?? orgTypes.find((x) => x === query.get("who")) ?? ""; // from the property report
  const [chosen, setChosen] = useState<string[] | null>(null);
  // The home property check sends several slugs, comma-separated.
  const presets = (preset ?? "").split(",").filter((slug) => services.some((s) => s.slug === slug));
  const picked = chosen ?? presets;
  const setPicked = (fn: (p: string[]) => string[]) => setChosen(fn(picked));
  const [urgency, setUrgency] = useState("");
  const [toldCounty, setCounty] = useState<string | null>(null);
  const county = toldCounty ?? places.find((x) => x === query.get("county")) ?? "";
  const [size, setSize] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Contact | null>(null);
  const [previous, setPrevious] = useState<Contact | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const last = readRequests().filter((r) => r.source === "consult").at(-1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (last) setPrevious(last);
  }, []);

  // Move focus to the new step's heading after a step change (not on first load).
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step, done]);

  const next = () => {
    setError("");
    if (step === 0 && !orgType) return setError("Pick the closest match.");
    if (step === 1 && picked.length === 0) return setError("Pick at least one, or call if you’re not sure.");
    setStep((s) => s + 1);
  };

  // A tap on a single-choice answer moves the form forward on its own (Matthew: "questionnaire
  // clicks should always move the progress forward"). Only pointer taps do it (detail > 0), so
  // arrowing through the choices with a keyboard does not jump ahead; Continue stays for that.
  const advance = (e: React.MouseEvent, ok = true) => {
    if (e.detail === 0 || !ok) return;
    setError("");
    window.setTimeout(() => setStep((s) => s + 1), 240); // long enough to see the tick land
  };

  const submit = async (form: FormData) => {
    setError("");
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const contact = { organization: get("organization"), name: get("name"), phone: get("phone"), email: get("email"), message: get("message") };
    if (!contact.organization || !contact.name || !contact.phone || !contact.email) return setError("Please fill in every field marked required.");
    setBusy(true);
    const saved = await upsertContact({
      source: "consult",
      ...contact,
      orgType,
      services: picked.map((slug) => services.find((s) => s.slug === slug)?.title ?? slug),
      urgency,
      county,
      size,
    });
    setBusy(false);
    setDone(saved);
    window.dispatchEvent(new Event("hpig:key-action"));
  };

  if (done) {
    return (
      <div className="card" style={{ display: "grid", gap: 16 }}>
        <span className="orb" style={{ width: 56, height: 56, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--sage)" }}>
          <Check size={28} aria-hidden="true" />
        </span>
        <h2 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(30px, 5vw, 48px)" }}>Request received, {done.name.split(" ")[0]}.</h2>
        <p>
          April’s team will reach you at <strong>{done.phone}</strong> to set up your free consultation. Expected reply: <Fact value={business.responseTime} />
        </p>
        {!done.delivered ? (
          <p className="placeholder" style={{ display: "block" }}>You’re offline. Your request is saved on this device and sends automatically when you reconnect.</p>
        ) : null}
        <ul className="creds">
          <li><Check size={18} aria-hidden="true" /> {done.orgType}{done.county ? `, ${done.county}` : ""}{done.size ? `, ${done.size}` : ""}</li>
          <li><Check size={18} aria-hidden="true" /> {done.services?.join(" · ")}</li>
          {done.urgency ? <li><Check size={18} aria-hidden="true" /> Timing: {done.urgency}</li> : null}
        </ul>
        <div className="hero-actions">
          <a href={business.phoneHref} className="btn btn-navy"><Phone size={18} aria-hidden="true" /> Call now instead</a>
          <Link href="/team" className="btn btn-ghost">Meet the team</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: "grid", gap: 20 }}>
      {previous && step === 0 ? (
        <p className="muted" style={{ fontSize: 15 }}>
          Your last request ({new Date(previous.createdAt).toLocaleDateString()}) is saved on this device{previous.delivered ? " and was sent" : " and will send when you’re online"}.
        </p>
      ) : null}
      <div>
        <div className="steps" aria-hidden="true">
          {steps.map((s, i) => <span key={s} data-on={i <= step} />)}
        </div>
        <p className="eyebrow eyebrow-deep" style={{ marginTop: 14 }}>Step {step + 1} of {steps.length}: {steps[step]}</p>
      </div>

      {step === 0 ? (
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
          <legend><h2 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>Who are you?</h2></legend>
          <div className="choice-grid">
            {orgTypes.map((t) => (
              <label key={t} className="choice">
                <input type="radio" name="orgType" value={t} checked={orgType === t} onChange={() => setOrgType(t)} onClick={(e) => advance(e)} />
                <span className="tick">{orgType === t ? <Check size={14} aria-hidden="true" /> : null}</span>
                {t}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {step === 1 ? (
        <>
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
            <legend><h2 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>What do you need help with?</h2></legend>
            <div className="choice-grid">
              {services.map((s) => {
                const on = picked.includes(s.slug);
                return (
                  <label key={s.slug} className="choice">
                    <input type="checkbox" checked={on} onChange={() => setPicked((p) => (on ? p.filter((x) => x !== s.slug) : [...p, s.slug]))} />
                    <span className="tick">{on ? <Check size={14} aria-hidden="true" /> : null}</span>
                    {s.title}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 10 }}>
            <legend className="legend">How soon? <span className="muted">(optional)</span></legend>
            <div className="choice-grid">
              {urgencies.map((u) => (
                <label key={u} className="choice">
                  <input type="radio" name="urgency" value={u} checked={urgency === u} onChange={() => setUrgency(u)} onClick={(e) => advance(e, picked.length > 0)} />
                  <span className="tick">{urgency === u ? <Check size={14} aria-hidden="true" /> : null}</span>
                  {u}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      ) : null}

      {step === 2 ? (
        <div style={{ display: "grid", gap: 16 }}>
          <h2 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>Where is it, and how big?</h2>
          <div className="field">
            <label htmlFor="county">County</label>
            <select id="county" value={county} onChange={(e) => setCounty(e.target.value)}>
              <option value="">Choose a county</option>
              {business.counties.map((c) => <option key={c} value={`${c} County`}>{c} County</option>)}
              <option value="Outside the service area">Somewhere else</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="size">Units, doors or staff <span className="muted">(optional)</span></label>
            <input id="size" value={size} onChange={(e) => setSize(e.target.value)} inputMode="text" placeholder="e.g. 120 units" />
            <span className="hint">A rough number helps April prepare for the call.</span>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <form action={submit} style={{ display: "grid", gap: 16 }} noValidate>
          <h2 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(26px, 4vw, 40px)" }}>How should we reach you?</h2>
          <div className="field">
            <label htmlFor="organization">Organization name *</label>
            <input id="organization" name="organization" autoComplete="organization" required />
          </div>
          <div className="field">
            <label htmlFor="name">Your name *</label>
            <input id="name" name="name" autoComplete="name" required />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="phone">Phone *</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required />
            </div>
            <div className="field">
              <label htmlFor="email">Email *</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="message">Anything April should know? <span className="muted">(optional)</span></label>
            <textarea id="message" name="message" />
          </div>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>
            <button type="submit" className="btn btn-navy" disabled={busy} style={{ flex: 1 }}>
              <Send size={18} aria-hidden="true" /> {busy ? "Sending…" : "Request my free consultation"}
            </button>
          </div>
        </form>
      ) : (
        <>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button> : null}
            <button type="button" className="btn btn-navy" onClick={next} style={{ flex: 1 }}>
              Continue <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

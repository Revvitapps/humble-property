"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { upsertContact } from "@/lib/pipeline";

/** Same five fields as the current Wix contact form, sent through the lead pipeline. */
export function ContactForm() {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "saved">("idle");
  const [error, setError] = useState("");

  const submit = async (form: FormData) => {
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const fields = { organization: get("organization"), name: get("name"), phone: get("phone"), email: get("email"), message: get("message") };
    if (Object.values(fields).some((v) => !v)) return setError("Please fill in every field.");
    setError("");
    setState("busy");
    const saved = await upsertContact({ source: "contact", ...fields });
    setState(saved.delivered ? "sent" : "saved");
    window.dispatchEvent(new Event("hpig:key-action"));
  };

  if (state === "sent" || state === "saved") {
    return (
      <div className="card" role="status">
        <h2 style={{ fontSize: 32 }}>Thanks. Your message is on its way.</h2>
        <p className="muted" style={{ marginTop: 10 }}>
          {state === "saved" ? "You’re offline, so it’s saved on this device and sends when you reconnect." : "April’s team will get back to you."}
        </p>
      </div>
    );
  }

  return (
    <form action={submit} className="card" style={{ display: "grid", gap: 16 }} noValidate>
      <h2 style={{ fontSize: 32 }}>Let us help your association</h2>
      {[
        ["organization", "Organization name", "organization", "text"],
        ["name", "Your name", "name", "text"],
        ["phone", "Phone", "tel", "tel"],
        ["email", "Email", "email", "email"],
      ].map(([id, label, auto, type]) => (
        <div className="field" key={id}>
          <label htmlFor={`c-${id}`}>{label} *</label>
          <input id={`c-${id}`} name={id} type={type} autoComplete={auto} required />
        </div>
      ))}
      <div className="field">
        <label htmlFor="c-message">Message *</label>
        <textarea id="c-message" name="message" required />
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button type="submit" className="btn btn-navy" disabled={state === "busy"}>
        <Send size={18} aria-hidden="true" /> {state === "busy" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

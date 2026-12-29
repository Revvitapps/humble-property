"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, X } from "lucide-react";
import { business } from "@/data/business";
import { services } from "@/data/services";
import { upsertContact } from "@/lib/pipeline";
import { RevvLink } from "./revv-switch";

type Option = { label: string; next?: string; href?: string; tel?: boolean };
type Node = { say: string[]; options: Option[] };

const human: Option[] = [
  { label: `Call ${business.phone}`, tel: true },
  { label: "Request a free consultation", href: "/consult" },
  { label: "Leave my number", next: "callback" },
];

/**
 * Scripted Ask helper. Every answer comes from the client's own site. Anything
 * about price, a contract or a specific association goes to a person: a call,
 * the free consultation, or a call-back request through the lead pipeline.
 */
const tree: Record<string, Node> = {
  start: {
    say: ["Hi, I can answer the quick questions. Anything about your own association goes straight to April’s team.", "What would you like to know?"],
    options: [
      { label: "What do you do?", next: "services" },
      { label: "Where do you work?", next: "area" },
      { label: "Who is April Knight?", next: "april" },
      { label: "Is the consultation free?", next: "free" },
      { label: "What does it cost?", next: "cost" },
      { label: "Our manager just left", next: "urgent" },
    ],
  },
  services: {
    say: ["Six kinds of help, for HOA and condo boards, property professionals and businesses:", services.map((s) => `${s.number} ${s.title}`).join("\n")],
    options: [{ label: "See all services", href: "/services" }, { label: "Which one fits us?", next: "fit" }, { label: "Something else", next: "start" }],
  },
  fit: {
    say: ["That depends on what’s going on in your community. April sorts it out on a free consultation, usually faster than reading about it."],
    options: human,
  },
  area: {
    say: [`Florida’s Panhandle: ${business.counties.slice(0, -1).join(", ")} and ${business.counties.at(-1)} counties.`, "Outside those counties? Ask April’s team."],
    options: [{ label: "Service area", href: "/service-area" }, ...human.slice(0, 2), { label: "Something else", next: "start" }],
  },
  april: {
    say: [
      "April Knight founded Humble Property Integrity Group. She’s a Florida Licensed Community Association Manager (LCAM), a Certified Pool Operator (CPO) and a published author, with 19 years of experience.",
    ],
    options: [{ label: "Meet the team", href: "/team" }, { label: "Talk to April", next: "human" }, { label: "Something else", next: "start" }],
  },
  free: {
    say: ["Yes. The first consultation is free, to see if you’re a good fit."],
    options: [{ label: "Request it now", href: "/consult" }, { label: `Call ${business.phone}`, tel: true }, { label: "Something else", next: "start" }],
  },
  cost: {
    say: ["Every association and business is different, so pricing is set after the free consultation, not quoted here.", "April’s team can tell you on the first call."],
    options: human,
  },
  urgent: {
    say: ["That’s what Interim Management & Stabilization is for: temporary management that keeps things steady during a transition or vacancy.", "If it’s urgent, calling is fastest."],
    options: [{ label: `Call ${business.phone}`, tel: true }, { label: "About interim management", href: "/services/interim-management" }, { label: "Leave my number", next: "callback" }],
  },
  human: {
    say: ["The best way to reach April’s team:"],
    options: human,
  },
};

type Line = { who: "bot" | "me"; text: string };

export function AskHelper() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Line[]>(() => tree.start.say.map((text) => ({ who: "bot", text })));
  const [node, setNode] = useState("start");
  const [sent, setSent] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  // The consultation form has its own call button; keep the floating Ask out of its way.
  const hideFab = usePathname() === "/consult";

  const say = (id: string, picked?: string) => {
    setNode(id);
    const lines: Line[] = picked ? [{ who: "me", text: picked }] : [];
    if (id === "callback") lines.push({ who: "bot", text: "Leave a name and number and April’s team will call you back." });
    else lines.push(...tree[id].say.map((text) => ({ who: "bot" as const, text })));
    setLog((l) => [...l, ...lines]);
  };

  useEffect(() => {
    const onAsk = () => setOpen(true);
    window.addEventListener("hpig:ask", onAsk);
    return () => window.removeEventListener("hpig:ask", onAsk);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    panel.current?.scrollTo({ top: panel.current.scrollHeight, behavior: "smooth" });
  }, [log]);

  const callback = async (form: FormData) => {
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    if (!name || !phone) return;
    await upsertContact({ source: "ask", name, phone, message: "Call-back requested from the Ask helper." });
    window.dispatchEvent(new Event("hpig:key-action"));
    setSent(true);
    setLog((l) => [...l, { who: "me", text: `${name}, ${phone}` }, { who: "bot", text: "Got it. April’s team will call you back." }]);
    setNode("start");
  };

  return (
    <>
      {!open && !hideFab ? (
        <button type="button" className="ask-fab" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <MessageCircle size={20} aria-hidden="true" /> Ask
        </button>
      ) : null}
      {open ? (
        <>
          <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="ask-title" ref={panel}>
            <div className="sheet-handle" />
            <div className="sheet-head">
              <h2 id="ask-title">Ask Humble Property</h2>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="chat-log" aria-live="polite">
              {log.map((line, i) => (
                <p key={i} className={`bubble ${line.who === "bot" ? "bubble-bot" : "bubble-me"}`} style={{ whiteSpace: "pre-line" }}>
                  {line.text}
                </p>
              ))}
            </div>
            {node === "callback" && !sent ? (
              <form action={callback} className="grid gap-3" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label htmlFor="cb-name">Name</label>
                  <input id="cb-name" name="name" autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor="cb-phone">Phone</label>
                  <input id="cb-phone" name="phone" type="tel" autoComplete="tel" required />
                </div>
                <button type="submit" className="btn btn-navy">
                  <Phone size={18} aria-hidden="true" /> Call me back
                </button>
              </form>
            ) : (
              <div className="chips">
                {(tree[node]?.options ?? tree.start.options).map((o) =>
                  o.tel ? (
                    <a key={o.label} href={business.phoneHref} className="chip chip-solid">
                      <Phone size={16} aria-hidden="true" /> {o.label}
                    </a>
                  ) : o.href ? (
                    <RevvLink key={o.label} href={o.href} className="chip" onClick={() => setOpen(false)}>
                      {o.label}
                    </RevvLink>
                  ) : (
                    <button key={o.label} type="button" className="chip" onClick={() => say(o.next!, o.label)}>
                      {o.label}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        </>
      ) : null}
    </>
  );
}

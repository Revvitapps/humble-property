import { NextResponse } from "next/server";
import { business } from "@/data/business";
import { cleanAnswers } from "@/data/report";
import { teamEmail, visitorEmail, type ReportPerson } from "@/lib/report-email";
import { siteUrl } from "@/lib/site";

const text = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");

// A slow-down for anyone hammering the form. Per server instance, so a helper and not a guarantee.
const recent = new Map<string, number[]>();
function tooMany(who: string) {
  const now = Date.now(), times = (recent.get(who) ?? []).filter((t) => now - t < 600_000);
  if (recent.size > 5000) recent.clear();
  recent.set(who, [...times, now]);
  return times.length >= 5;
}

/**
 * Emails the property report to the visitor and to April's team, together.
 * Sending is off until RESEND_API_KEY, REPORT_FROM and REPORT_TO are all set;
 * until then the two emails come back for the page to show as a preview.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 6000) return NextResponse.json({ error: "too large" }, { status: 413 });
  let body: Record<string, unknown> | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "invalid json" }, { status: 400 });
  const answers = cleanAnswers(body);
  const person: ReportPerson = { name: text(body.name, 80), property: text(body.property, 100), email: text(body.email, 200) };
  if (!answers.gaps.length || !person.name || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(person.email)) {
    return NextResponse.json({ error: "a gap, a name and a valid email are required" }, { status: 422 });
  }
  // This address book is typed by strangers: no links in the only two free-text fields that reach an inbox.
  if (/:\/\/|www\.|\.(com|net|org|io|ru|co)\b/i.test(person.name + " " + person.property)) {
    return NextResponse.json({ error: "please leave web addresses out of the names" }, { status: 422 });
  }

  const { RESEND_API_KEY: key, REPORT_FROM: from, REPORT_TO: to } = process.env;
  const sending = Boolean(key && from && to);
  const base = sending ? siteUrl : new URL(request.url).origin;
  const visitor = visitorEmail(answers, person, base), team = teamEmail(answers, person, base);
  if (!sending) return NextResponse.json({ sent: false, preview: { visitor, team } });

  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown")) return NextResponse.json({ error: "too many requests" }, { status: 429 });
  try {
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `report-${text(body.id, 64) || crypto.randomUUID()}` },
      body: JSON.stringify([
        { from, to: [person.email], reply_to: business.email, ...visitor },
        { from, to: [to], reply_to: person.email, ...team },
      ]),
    });
    if (res.ok) return NextResponse.json({ sent: true });
    console.error("report email refused", res.status);
  } catch {
    console.error("report email failed");
  }
  return NextResponse.json({ error: "could not send" }, { status: 502 });
}

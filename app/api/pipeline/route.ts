import { NextResponse } from "next/server";

const MAX = 4000;
const clip = (v: unknown, n = 300) => (typeof v === "string" ? v.slice(0, n).trim() : undefined);

/**
 * Receives every lead from lib/pipeline.ts. Validates and trims it, then
 * forwards it to PIPELINE_WEBHOOK_URL (Slack, Zapier, a CRM) when configured.
 * With no webhook set it simply accepts the lead, so the prototype works.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX * 3) return NextResponse.json({ error: "too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const lead = {
    id: clip(body.id, 64),
    source: clip(body.source, 20),
    createdAt: clip(body.createdAt, 40),
    name: clip(body.name, 120),
    phone: clip(body.phone, 40),
    email: clip(body.email, 200),
    organization: clip(body.organization, 200),
    orgType: clip(body.orgType, 80),
    services: Array.isArray(body.services) ? body.services.slice(0, 6).map((s) => clip(s, 80)) : undefined,
    county: clip(body.county, 60),
    size: clip(body.size, 60),
    urgency: clip(body.urgency, 60),
    message: clip(body.message, MAX),
  };
  if (!lead.name || (!lead.phone && !lead.email)) {
    return NextResponse.json({ error: "name and a phone or email are required" }, { status: 422 });
  }

  const hook = process.env.PIPELINE_WEBHOOK_URL;
  if (hook) {
    const text =
      `New ${lead.source} request: ${lead.name}` +
      (lead.organization ? ` (${lead.organization})` : "") +
      (lead.services?.length ? `\nNeeds: ${lead.services.join(", ")}` : "") +
      (lead.county ? `\nCounty: ${lead.county}` : "") +
      `\n${[lead.phone, lead.email].filter(Boolean).join(" · ")}` +
      (lead.message ? `\n> ${lead.message}` : "");
    try {
      const res = await fetch(hook, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.PIPELINE_WEBHOOK_SECRET ? { "X-Pipeline-Secret": process.env.PIPELINE_WEBHOOK_SECRET } : {}),
        },
        body: JSON.stringify({ text, lead }),
      });
      if (!res.ok) return NextResponse.json({ ok: false, forwarded: false }, { status: 502 });
      return NextResponse.json({ ok: true, forwarded: true });
    } catch {
      return NextResponse.json({ ok: false, forwarded: false }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true, forwarded: false });
}

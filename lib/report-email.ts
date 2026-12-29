import { business } from "@/data/business";
import { marketNotes } from "@/data/market";
import { buildReport, consultHref, count, type ReportAnswers } from "@/data/report";

export type ReportPerson = { name: string; property: string; email: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FACE = "font-family:'Wix Madefor Text',Helvetica,Arial,sans-serif;";
const p = (html: string, style = "") => `<p style="margin:0 0 14px;${FACE}font-size:16px;line-height:1.55;color:#12374b;${style}">${html}</p>`;
const h = (html: string) => `<h2 style="margin:0 0 6px;${FACE}font-size:21px;line-height:1.25;font-weight:600;color:#12374b;">${html}</h2>`;
const row = (html: string, style = "") => `<tr><td style="padding:24px 32px;${style}">${html}</td></tr>`;
const line = "border-top:1px solid #d9e0d0;";

function shell(base: string, heading: string, sub: string, rows: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${heading}</title></head><body style="margin:0;background:#f5f7ef;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7ef;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td style="background:#12374b;padding:28px 32px;"><img src="${base}/brand/hpig-logo.png" alt="${business.name}" width="72" style="display:block;margin-bottom:18px;"><h1 style="margin:0;${FACE}font-size:30px;line-height:1.15;font-weight:500;color:#d0e39a;">${heading}</h1><p style="margin:10px 0 0;${FACE}font-size:15px;color:#ffffff;">${sub}</p></td></tr>
${rows}
<tr><td style="background:#0c2735;padding:20px 32px;${FACE}font-size:13px;line-height:1.6;color:#b8c6cd;">${business.name}<br>${business.phone} &middot; ${business.email}</td></tr>
</table></td></tr></table></body></html>`;
}

/** The copy the visitor gets. Same content as the page, nothing added. */
export function visitorEmail(answers: ReportAnswers, person: ReportPerson, base: string) {
  const { items, rules } = buildReport(answers);
  const gaps = items.map(({ service, open, people }) =>
    row(
      p(service.number, "margin-bottom:4px;font-size:13px;font-weight:700;color:#4f6b1f;") +
        h(esc(service.gap)) +
        (open.length ? p(`<strong>No clear answer today:</strong><br>${open.map(esc).join("<br>")}`) : "") +
        p(`<strong>${esc(service.title)}.</strong> ${esc(service.short)}`) +
        p(`You would work with ${people.map((m) => `${esc(m.name)}, ${esc(m.role)}`).join(" and ")}.`, "margin:0;color:#5a6e78;font-size:15px;"),
      line,
    ),
  );
  const law = rules.length
    ? row(
        h("Florida rules to ask about") +
          (marketNotes.confirmedByClient ? "" : p("[TO CONFIRM: Revvit research, for April to check before launch]", "font-size:13px;color:#5c4400;background:#fdeeb0;padding:4px 8px;")) +
          rules.map((r) => p(`<strong>${esc(r.title)}.</strong> ${esc(r.body)} <span style="color:#5a6e78;font-size:14px;">${esc(r.source)}</span>`)).join(""),
        line,
      )
    : "";
  return {
    subject: `Your property report${person.property ? `: ${person.property}` : ""}`,
    html: shell(
      base,
      "Your property report",
      `${esc(person.property || answers.who)}${answers.place ? ` &middot; ${esc(answers.place)}` : ""}`,
      row(p(`Hi ${esc(person.name)},`) + p(`You ticked ${count(items.length, "gap")}${answers.open.length ? ` and ${count(answers.open.length, "question")} with no clear answer` : ""}. Here is the list, and who can help with each one.`, "margin:0;")) +
        gaps.join("") + law +
        row(p(esc(business.consultOffer)) + `<a href="${esc(base + consultHref(answers))}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#d0e39a;color:#12374b;${FACE}font-size:16px;font-weight:700;text-decoration:none;">Request my free consultation</a>`, line),
    ),
  };
}

/** The copy April's team gets: who it is, how to reach them, what they ticked. */
export function teamEmail(answers: ReportAnswers, person: ReportPerson, base: string) {
  const { items } = buildReport(answers);
  const facts = [["Name", person.name], ["Email", person.email], ["Property", person.property], ["Who they are", answers.who], ["Where", answers.place]].filter(([, v]) => v);
  return {
    subject: `New property report: ${person.property || person.name}`,
    html: shell(
      base,
      `New property report`,
      `${esc(person.name)}${person.property ? ` &middot; ${esc(person.property)}` : ""}`,
      row(facts.map(([k, v]) => p(`<span style="color:#5a6e78;">${k}</span><br><strong>${esc(v)}</strong>`, "margin-bottom:10px;")).join("")) +
        items.map(({ service, open }) => row(h(`${service.number} ${esc(service.title)}`) + p(`&ldquo;${esc(service.gap)}&rdquo;`) + (open.length ? p(`<strong>No clear answer today:</strong><br>${open.map(esc).join("<br>")}`, "margin:0;") : ""), line)).join("") +
        row(p("Reply to this email to answer them directly.", "margin:0;"), line),
    ),
  };
}

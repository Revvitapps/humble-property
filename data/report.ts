import { marketNotes } from "./market";
import { business } from "./business";
import { getService, type Service } from "./services";
import { getTeamMember, type TeamMember } from "./team";

/** Who is asking: the same choices as the consultation form. */
export const orgTypes = ["HOA board", "Condominium board", "Property manager or professional", "Business owner", "Something else"];
export const places = [...business.counties.map((c) => `${c} County`), "Outside the service area"];

/**
 * What the property report asks about each gap. Every question is one of the
 * 25 from the home intro (data/intro.ts), so there is no new claim or advice
 * here. The pairing with a service is Revvit's, for April to approve.
 */
const questions: Record<string, string[]> = {
  "community-association-consulting": ["Who runs the meeting and sends the minutes?", "Who plans the reserve projects?", "Who reads the new Florida rules?"],
  "remote-support": ["Who answers the email nobody answered?", "Who keeps the owners updated?", "Who does all of it when you are out of town?"],
  "interim-management": ["Who covers when the manager leaves?", "Who takes the board’s calls?", "Who compares the vendor bids?"],
  "business-operations": ["Who books the cleaners this week?", "Who trains the new hire?", "Who answers the guest at 11 at night?"],
  "pool-property": ["Who watches the pool chemistry?", "Who keeps the amenities open?", "Who schedules the inspection?"],
  "technology-systems": ["Who keeps the records straight?", "Who tracks the budget through the season?", "Who renews the licences and permits?"],
};

/** Which research notes (data/market.ts, unconfirmed until April checks them) apply to whom. HB 913 is condominium law. */
const rules = [
  { note: marketNotes.items[0], gaps: ["community-association-consulting"], who: ["Condominium board", "Property manager or professional"] },
  { note: marketNotes.items[1], gaps: ["community-association-consulting", "remote-support", "technology-systems"], who: ["Condominium board", "Property manager or professional"] },
  { note: marketNotes.items[2], gaps: ["community-association-consulting"], who: ["Condominium board", "Property manager or professional"] },
  { note: marketNotes.items[3], gaps: ["community-association-consulting", "business-operations", "pool-property"], who: ["HOA board", "Condominium board", "Property manager or professional"] },
];

export type ReportAnswers = { gaps: string[]; who: string; place: string; open: string[] };
export type ReportItem = { service: Service; asks: string[]; open: string[]; people: TeamMember[] };

export const asksFor = (slug: string) => questions[slug] ?? [];

/** Keeps only answers the report itself offers, so nothing typed into a link or a request ends up in it. */
export function cleanAnswers(raw: { gaps?: unknown; who?: unknown; place?: unknown; open?: unknown }): ReportAnswers {
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const asked = list(raw.gaps);
  const gaps = Object.keys(questions).filter((slug) => asked.includes(slug));
  const open = list(raw.open);
  return {
    gaps,
    who: orgTypes.find((x) => x === raw.who) ?? "",
    place: places.find((x) => x === raw.place) ?? "",
    open: gaps.flatMap(asksFor).filter((q) => open.includes(q)),
  };
}

export function buildReport({ gaps, who, open }: ReportAnswers) {
  const items: ReportItem[] = gaps.flatMap((slug) => {
    const service = getService(slug);
    if (!service) return [];
    const asks = asksFor(slug);
    return [{ service, asks, open: asks.filter((q) => open.includes(q)), people: service.team.map(getTeamMember).filter((m) => m !== undefined) }];
  });
  return { items, rules: rules.filter((r) => r.who.includes(who) && r.gaps.some((g) => gaps.includes(g))).map((r) => r.note) };
}

export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** The consultation form, already filled in with these answers. */
export const consultHref = ({ gaps, who, place }: ReportAnswers) =>
  `/consult?${new URLSearchParams({ service: gaps.join(","), ...(who && { who }), ...(place && { county: place }) })}`;

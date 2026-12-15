/**
 * Everything the prototype says about Humble Property Integrity Group, taken
 * from humblepropertyintegritygroup.com (Wix) on 2026-12-15. Raw notes are in
 * docs/recovered/humblepropertyintegritygroup-2026-12-15/. Nothing here is
 * invented: unknowns are PLACEHOLDER strings that render visibly.
 */

export const PLACEHOLDER = (what: string) => `[PLACEHOLDER: ${what}]`;

export const business = {
  name: "Humble Property Integrity Group",
  shortName: "Humble Property",
  initials: "HPIG",
  headline: "Professional Association & Business Operations Consulting",
  tagline: "Experience You Can Trust. Solutions That Work.",
  phone: "(850) 520-1280",
  phoneHref: "tel:+18505201280",
  email: "April@HumblePropertyIntegrityGroup.com",
  emailHref: "mailto:April@HumblePropertyIntegrityGroup.com",
  intro:
    "Humble Property Integrity Group provides practical, personalized support for associations, property professionals, and businesses.",
  consultOffer: "Request a free consultation to see if we’re a good fit.",
  founder: {
    name: "April Knight",
    title: "Founder & Lead Consultant",
    credentials: [
      "Florida Licensed Community Association Manager (LCAM)",
      "Certified Pool Operator (CPO)",
      "Published author",
    ],
    years: 19,
  },
  counties: ["Okaloosa", "Walton", "Bay", "Gulf", "Santa Rosa", "Escambia"],
  hours: PLACEHOLDER("office hours"),
  responseTime: PLACEHOLDER("how fast April’s team replies"),
  address: PLACEHOLDER("office or mailing address, if public"),
  social: [] as { label: string; href: string }[],
} as const;

/** The four figures on the current home page, as written there. */
export const stats = [
  { value: "100s", label: "Properties managed" },
  { value: "75", label: "Community associations on contract" },
  { value: "22", label: "Letters of recommendation" },
  { value: "19", label: "Years of experience" },
] as const;

import { PLACEHOLDER } from "./business";

/**
 * The six services from the Wix home page, in their order, with their
 * one-line descriptions. `need` is the plain-language problem a board member
 * or owner would tap on the home screen. `team` pairs each service with the
 * people whose listed roles match it (an inference from the Team page, to
 * confirm with April).
 */
export type Service = {
  slug: string;
  number: string;
  title: string;
  short: string;
  need: string;
  forWho: string;
  photo: string;
  team: string[];
  included: string;
  pricing: string;
};

export const services: Service[] = [
  {
    slug: "community-association-consulting",
    number: "01",
    title: "Community Association Consulting",
    short: "Expert guidance helping HOA and condominium boards operate more effectively.",
    need: "Our board needs a steady hand",
    forWho: "HOA and condominium boards",
    photo: "/photos/gated-entry.jpg",
    team: ["april-knight", "hailey-mccullough"],
    included: PLACEHOLDER("3 to 5 things a board gets, e.g. meeting support, governing documents, budgets"),
    pricing: PLACEHOLDER("how this is priced: per door, monthly retainer or hourly"),
  },
  {
    slug: "remote-support",
    number: "02",
    title: "Remote Operational & Administrative Support",
    short: "Reliable remote assistance streamlining communications, documentation, scheduling, and daily operations.",
    need: "We’re behind on email, records and scheduling",
    forWho: "Associations, managers and businesses",
    photo: "/photos/neighborhood-aerial.jpg",
    team: ["cricket-kennedy", "katrina-schlumpf"],
    included: PLACEHOLDER("which tasks the remote team takes on, and the tools they work in"),
    pricing: PLACEHOLDER("monthly plan or hourly block"),
  },
  {
    slug: "interim-management",
    number: "03",
    title: "Interim Management & Stabilization",
    short: "Temporary management solutions ensuring operational stability during transitions and vacancies.",
    need: "Our manager just left",
    forWho: "Associations between managers or management companies",
    photo: "/photos/coast-aerial.jpg",
    team: ["april-knight", "hailey-mccullough"],
    included: PLACEHOLDER("what happens in the first 30 days of an interim engagement"),
    pricing: PLACEHOLDER("interim rate and minimum term"),
  },
  {
    slug: "business-operations",
    number: "04",
    title: "Business Operations Consulting",
    short: "Improving business efficiency through stronger workflows, staff training, and accountability.",
    need: "Our business needs better workflows",
    forWho: "Owners and property professionals",
    photo: "/photos/neighborhood-aerial.jpg",
    team: ["april-knight", "phillip-tracy"],
    included: PLACEHOLDER("typical deliverables: workflow map, training plan, accountability check-ins"),
    pricing: PLACEHOLDER("project fee or retainer"),
  },
  {
    slug: "pool-property",
    number: "05",
    title: "Pool & Property Consulting",
    short: "Professional guidance improving pool operations, property maintenance, and amenity oversight.",
    need: "Our pool or amenities need attention",
    forWho: "Communities with pools and shared amenities",
    photo: "/photos/gated-entry.jpg",
    team: ["april-knight", "tiffany-aral"],
    included: PLACEHOLDER("what a pool and amenity review covers"),
    pricing: PLACEHOLDER("site visit fee or ongoing oversight rate"),
  },
  {
    slug: "technology-systems",
    number: "06",
    title: "Technology & Systems Consulting",
    short: "Modernizing operations through software implementation, automation, training, and digital solutions.",
    need: "We need better software and systems",
    forWho: "Associations and businesses ready to modernize",
    photo: "/photos/coast-aerial.jpg",
    team: ["phillip-tracy", "april-knight"],
    included: PLACEHOLDER("software they set up and train on"),
    pricing: PLACEHOLDER("setup fee and training rate"),
  },
];

export const getServices = () => services;
export const getService = (slug: string) => services.find((s) => s.slug === slug);

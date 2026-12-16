import { PLACEHOLDER } from "./business";

/**
 * The software funnel page (/software). The client's Wix home page plays an
 * 87-second promo for a property management platform; the facts below are only
 * what that video shows on screen. The wording around them is Revvit's, and the
 * film on the page is our own (video/software-film), not their footage.
 * Nothing here is confirmed by April yet.
 */
export const software = {
  confirmedByClient: false,
  eyebrow: "Property management software",
  title: "One place to run the whole property.",
  lead: "If the association still lives in spreadsheets, inboxes and paper, see what it looks like in one system, with a licensed manager walking you through it.",
  film: {
    src: "/video/software-film.mp4",
    poster: "/video/software-film-poster.jpg",
    seconds: 38,
    transcript: [
      "Still running the association on spreadsheets, email and paper?",
      "One place for the whole property: units and residents, tickets, billing, accounting, vendors, purchase orders, mass communications and a calendar.",
      "Designed by community association managers.",
      "Your walkthrough is with April Knight, Florida Licensed Community Association Manager, 19 years of experience.",
      "See it on a free consultation. Humble Property Integrity Group, (850) 520-1280.",
    ],
  },
  /** Modules named on screen in the client's video. */
  modules: [
    { title: "Units and residents", body: "Every unit, owner and resident on one record." },
    { title: "Tickets", body: "Requests and work orders, open and closed, on a calendar." },
    { title: "Billing and accounting", body: "Billing, sales orders and accounting in the same place." },
    { title: "Vendors and purchase orders", body: "Who you buy from and what is on order." },
    { title: "Mass communications", body: "One message to the whole community." },
    { title: "Users and settings", body: "Who can sign in, and what each person sees." },
  ],
  builtBy: "Designed by community association managers.",
  steps: [
    { title: "Tell us what you run on today", body: "Tick the gaps on the home page or just ask. It takes a minute." },
    { title: "See it on a free consultation", body: "A walkthrough on your own questions, not a canned demo." },
    { title: "Setup and training", body: PLACEHOLDER("what setup, training and pricing look like") },
  ],
  toConfirm: [
    PLACEHOLDER("the product’s name and how Humble Property offers it (reseller, partner or its own)"),
    PLACEHOLDER("the video’s offer of free use with their merchant provider, and its terms"),
  ],
} as const;

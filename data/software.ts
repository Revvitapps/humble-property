import { PLACEHOLDER } from "./business";

/**
 * The software funnel page (/software). It shows Revv Stay, Revvit's own property
 * software (repo Revvitapps/stayos; renamed from StayOS on 2026-12-16), as the system behind the client's
 * "Technology & Systems Consulting" service. Screens are real Revv Stay screens
 * with its seeded demo business, never client data. The wording is Revvit's and
 * nothing here is confirmed by April yet. Claims from the third-party video on
 * her Wix home page were removed on 2026-12-16 (Matthew): only say what her own
 * site lists, or what Revv Stay really does.
 */
export const software = {
  confirmedByClient: false,
  eyebrow: "Property software",
  title: "One place to run the rentals.",
  lead: "Bookings, cleaning, maintenance and owner statements in one system, so the office is not run from spreadsheets, inboxes and paper.",
  product: "Revv Stay, built by Revvit. Every screen here shows demo data.",
  /** Revv Stay's own desktop demo (stayos repo, marketing/revv-stay-launch, 2026-12-16). Silent. */
  film: {
    src: "/video/revv-stay-demo.mp4",
    poster: "/video/revv-stay-demo-poster.jpg",
    seconds: 26,
    width: 1920,
    height: 1200,
    transcript: [
      "The Revv Stay logo: Every stay, handled.",
      "Today: check-ins, check-outs, revenue this month and what needs attention.",
      "Bookings: every stay with its dates, channel and status, and the month on a calendar.",
      "A booking opened, with the guest's payment, the channel payout and the owner payout.",
      "Cleaning: turnovers due today and this week, and the ones already verified.",
      "Owners: an owner's properties and a statement generated for a chosen period.",
      "Canvas: describe a report or tool in plain English, or start from a template.",
    ],
  },
  /** What Revv Stay does today, each with a real screen. */
  modules: [
    { title: "Today", body: "Arrivals, departures and anything that needs attention, on one screen each morning.", image: "/software/revv-stay-today.jpg" },
    { title: "Bookings", body: "Every booking on one calendar, with Airbnb, Vrbo and Booking.com calendars synced in.", image: "/software/revv-stay-calendar.jpg" },
    { title: "Cleaning", body: "Each turnover is assigned, done and verified before the next guest checks in.", image: "/software/revv-stay-cleaning.jpg" },
    { title: "Maintenance", body: "Requests by priority, from reported to assigned to completed.", image: "/software/revv-stay-maintenance.jpg" },
    { title: "Owner statements", body: "A statement for each owner and period, exported as a PDF.", image: "/software/revv-stay-owner.jpg" },
    { title: "Reports", body: "Describe the report you need in plain English and it is built from your own data.", image: "/software/revv-stay-canvas.jpg" },
  ],
  phone: [
    { image: "/software/revv-stay-phone-today.jpg", alt: "Revv Stay on a phone: today’s check-ins and what needs attention, with demo data" },
    { image: "/software/revv-stay-phone-cleaning.jpg", alt: "Revv Stay on a phone: the cleaning list with verified turnovers, with demo data" },
  ],
  steps: [
    { title: "Tell us what you run on today", body: "Tick the gaps on the home page or just ask. It takes a minute." },
    { title: "See it on a free consultation", body: "A walkthrough on your own questions, not a canned demo." },
    { title: "Setup and training", body: PLACEHOLDER("what setup, training and pricing look like") },
  ],
} as const;

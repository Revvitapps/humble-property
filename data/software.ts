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
  film: {
    src: "/video/software-film.mp4",
    poster: "/video/software-film-poster.jpg",
    seconds: 48,
    transcript: [
      "Still running the association on spreadsheets, email and paper?",
      "One place to run the rentals. Revv Stay, built by Revvit. Shown with demo data.",
      "Today: arrivals, departures and what needs attention.",
      "Bookings: every booking on one calendar.",
      "Cleaning: turnovers checked off before the next guest.",
      "Maintenance: requests tracked from reported to done.",
      "Owner statements: statements for every owner, ready to send.",
      "Reports: ask for a report in plain English.",
      "See it on a free consultation. Humble Property Integrity Group, (850) 520-1280.",
    ],
  },
  /** What Revv Stay does today, each with a real screen. */
  modules: [
    { title: "Today", body: "Arrivals, departures and anything that needs attention, on one screen each morning.", image: "/software/stayos-today.jpg" },
    { title: "Bookings", body: "Every booking on one calendar, with Airbnb, Vrbo and Booking.com calendars synced in.", image: "/software/stayos-calendar.jpg" },
    { title: "Cleaning", body: "Each turnover is assigned, done and verified before the next guest checks in.", image: "/software/stayos-cleaning.jpg" },
    { title: "Maintenance", body: "Requests by priority, from reported to assigned to completed.", image: "/software/stayos-maintenance.jpg" },
    { title: "Owner statements", body: "A statement for each owner and period, exported as a PDF.", image: "/software/stayos-owner.jpg" },
    { title: "Reports", body: "Describe the report you need in plain English and it is built from your own data.", image: "/software/stayos-canvas.jpg" },
  ],
  phone: [
    { image: "/software/stayos-phone-today.jpg", alt: "Revv Stay on a phone: today’s check-ins and what needs attention, with demo data" },
    { image: "/software/stayos-phone-cleaning.jpg", alt: "Revv Stay on a phone: the cleaning list with verified turnovers, with demo data" },
  ],
  steps: [
    { title: "Tell us what you run on today", body: "Tick the gaps on the home page or just ask. It takes a minute." },
    { title: "See it on a free consultation", body: "A walkthrough on your own questions, not a canned demo." },
    { title: "Setup and training", body: PLACEHOLDER("what setup, training and pricing look like") },
  ],
} as const;

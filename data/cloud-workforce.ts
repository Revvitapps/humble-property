/**
 * The Cloud Workforce, for the RevvedUp software page. Matthew, 2026-12-29:
 * April told him she is a part owner of it and had it made to use and to sell.
 * Everything here is said or shown in the video on her current home page
 * (her original file, 87 seconds); nothing is added. April confirms in writing
 * before launch. The video also says it rivals other software and is free with
 * a merchant provider: those claims stay in the video and its transcript only.
 */
export const cloudWorkforce = {
  confirmedByClient: false,
  eyebrow: "Property software",
  title: "The Cloud Workforce.",
  lead: "A complete property management software, developed by April Knight and designed by community association managers.",
  video: { src: "/video/cloud-workforce.mp4", small: "/video/cloud-workforce-small.mp4", captions: "/video/cloud-workforce.vtt", seconds: 87 },
  transcript: [
    "The Cloud Workforce, software for property management and community association managers. With 18 years of experience as a community association manager, April Knight developed a complete property management software designed to rival current state-of-the-art software programs. The Cloud Workforce, or TCW as it's colloquially known, is a veritable Swiss Army knife of capabilities.",
    "Modules like accounting are built in, but you can integrate with external accounting like QuickBooks if desired. Other modules include unit and resident management, budgeting, bid package management, marketing and mass communications, just to name a few. Competing software is expensive, hard to manage, and inflexible.",
    "TCW is designed by community association managers, so there is a heavy emphasis on making the job easier for day-to-day tasks. CAMs need software that support their management style and effort. Thanks to the flexibility of TCW, this is easily achieved. With a focus on unit and property management, and by implementing automations throughout the software, TCW frees up management time to better focus on the residents. This creates a happier work environment and greater satisfaction for residents and customers.",
    "Partnering with one of our merchant providers subsidizes the cost of the software, so it's free for you to use. The program's flexibility allows you to choose your merchant platform and change it if you wish."
  ],
  /** Named in the narration or on screen, each with the screen the video shows for it. */
  modules: [
    { title: "Tickets", body: "Open and closed tickets, with a calendar view.", image: "/software/tcw-tickets.jpg" },
    { title: "Accounting", body: "Built in, or integrate with external accounting like QuickBooks.", image: "/software/tcw-accounting.jpg" },
    { title: "Units and residents", body: "Unit and resident management in the same system.", image: "/software/tcw-units.jpg" },
    { title: "Budgeting", body: "Budgets listed by fiscal year.", image: "/software/tcw-budget.jpg" },
    { title: "Bid packages", body: "Bid packages created and kept in one list.", image: "/software/tcw-bids.jpg" },
    { title: "Marketing and mass communications", body: "Built in as a module, not a separate tool.", image: "/software/tcw-marketing.jpg" },
  ],
} as const;

/**
 * "What a rental-heavy building is up against now": the pressures band on the
 * home page. These are Revvit's research notes on Florida law, not text from
 * the client's site, so each carries its source and the whole band shows a
 * visible "to confirm" tag until April (a Florida LCAM) has checked every line.
 * Set `confirmedByClient` to true only when she has.
 */
export const marketNotes = {
  confirmedByClient: false,
  heading: "What a rental-heavy building is up against now",
  items: [
    {
      title: "Reserves are no longer optional",
      body: "Buildings of three stories or more need a structural integrity reserve study, and every director signs that they received it.",
      source: "Florida HB 913 (2025)",
    },
    {
      title: "Records go online, fast",
      body: "Minutes and required records must be on the association website and updated within 30 days of any change.",
      source: "Florida HB 913 (2025)",
    },
    {
      title: "Big budget jumps need a plan B",
      body: "A budget more than 15% above last year must come with a substitute budget owners can choose instead.",
      source: "Florida HB 913 (2025)",
    },
    {
      title: "Fines will not fix guests",
      body: "Fines are generally capped at $100 a violation, so rules and guest registration have to work before check-in.",
      source: "Fla. Stat. 718.303, 720.305",
    },
  ],
} as const;

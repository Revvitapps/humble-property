import type { Metadata } from "next";
import { PropertyReport } from "@/components/property-report";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";

export const metadata: Metadata = {
  title: "Your property report",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

/** The end of the RevvedUp property check, over the same film as its home page. */
export default function ReportPage() {
  return (
    <div className="film-hero film-report on-dark">
      <Film still={<Still />} />
      <section className="wrap"><PropertyReport /></section>
    </div>
  );
}

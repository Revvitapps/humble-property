import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/service-area" },
  title: "Service Area: Northwest Florida",
  description: "Humble Property Integrity Group serves associations and businesses in Okaloosa, Walton, Bay, Gulf, Santa Rosa and Escambia counties, Florida.",
};

export default function ServiceAreaPage() {
  return (
    <>
      <PageIntro eyebrow="Service area" title="Six counties along the Panhandle." lead="Associations, property professionals and businesses across Northwest Florida." />
      <section className="wrap section on-dark" style={{ paddingTop: 8 }}>
        <ul className="counties">
          {business.counties.map((c) => (
            <li key={c}>{c}<span>County, Florida</span></li>
          ))}
        </ul>
        <div className="hero-actions" style={{ marginTop: 32, justifyContent: "center" }}>
          <Link href="/consult" className="btn btn-sage">Request a free consultation <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}

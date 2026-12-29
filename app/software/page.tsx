import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { RevvStay, SoftwareSteps, softwareConsult } from "@/components/software-parts";
import { business } from "@/data/business";
import { software } from "@/data/software";

export const metadata: Metadata = {
  alternates: { canonical: "/software" },
  title: "Property management software",
  description: "Bookings, cleaning, maintenance and owner statements in one system. See it on a free consultation with Humble Property Integrity Group.",
};

export default function SoftwarePage() {
  return (
    <>
      <PageIntro eyebrow={software.eyebrow} title={software.title} lead={software.lead}>
        <div className="hero-actions" style={{ marginTop: 26, justifyContent: "center" }}>
          <Link href={softwareConsult} className="btn btn-sage">Ask for a walkthrough <ArrowRight size={18} aria-hidden="true" /></Link>
          <a href={business.phoneHref} className="btn btn-ghost"><Phone size={18} aria-hidden="true" /> Call</a>
        </div>
      </PageIntro>

      <RevvStay />
      <SoftwareSteps />
    </>
  );
}

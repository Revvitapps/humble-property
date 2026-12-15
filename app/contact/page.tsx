import type { Metadata } from "next";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { ContactForm } from "@/components/contact-form";
import { Fact } from "@/components/placeholder";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description: `Call ${business.phone} or email April Knight’s team at Humble Property Integrity Group. Serving Okaloosa, Walton, Bay, Gulf, Santa Rosa and Escambia counties.`,
};

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Work with us" title="Let us help your association." />
      <section className="wrap section on-light" style={{ paddingTop: 32 }}>
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ display: "grid", gap: 16 }}>
            <a href={business.phoneHref} className="btn btn-navy btn-block"><Phone size={18} aria-hidden="true" /> Call {business.phone}</a>
            <a href={business.emailHref} className="btn btn-ghost btn-block" style={{ wordBreak: "break-all" }}><Mail size={18} aria-hidden="true" /> Email April</a>
            <ul className="creds">
              <li><Clock size={18} aria-hidden="true" /> <span>Hours: <Fact value={business.hours} /></span></li>
              <li><MapPin size={18} aria-hidden="true" /> <span>{business.counties.join(", ")} counties</span></li>
              <li><MapPin size={18} aria-hidden="true" /> <span><Fact value={business.address} /></span></li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}

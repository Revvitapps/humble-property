import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { ConsultForm } from "@/components/consult-form";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/consult" },
  title: "Request a Free Consultation",
  description: "Four quick steps to a free consultation with April Knight’s team. HOA and condo boards, property professionals and businesses in Northwest Florida.",
};

export default function ConsultPage() {
  return (
    <>
      <PageIntro eyebrow="Free consultation" title="See if we’re a good fit." lead={<>Four quick steps. Prefer to talk? <a href={business.phoneHref} style={{ color: "var(--sage)", fontWeight: 700 }}><Phone size={16} style={{ display: "inline", verticalAlign: "-2px" }} aria-hidden="true" /> {business.phone}</a></>} />
      <section className="wrap section on-light" style={{ paddingTop: 32 }}>
        {/* The cap sits on an inner block: a max-width on a .wrap section collapses it on wide screens. */}
        <div style={{ maxWidth: 960, marginInline: "auto" }}>
          <ConsultForm />
        </div>
      </section>
    </>
  );
}

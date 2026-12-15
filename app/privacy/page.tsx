import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" }, title: "Privacy Policy", description: `How ${business.name} handles information sent through this website.` };

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Policy" title="Privacy policy" />
      <section className="wrap section on-light prose" style={{ paddingTop: 32 }}>
        <p><span className="placeholder">[PLACEHOLDER: carry over the policy text from humblepropertyintegritygroup.com/privacy-policy, then add the lines below once April approves them]</span></p>
        <h2>What this site collects</h2>
        <p>When you request a consultation or send a message, we receive the details you type: organization, name, phone, email, and what you need. A copy is kept on your own device so a request is not lost if your signal drops.</p>
        <p>Page visits are counted without cookies or personal identifiers.</p>
        <h2>Questions</h2>
        <p>Call <a href={business.phoneHref}>{business.phone}</a> or email <a href={business.emailHref}>{business.email}</a>.</p>
      </section>
    </>
  );
}

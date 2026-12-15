import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/accessibility" }, title: "Accessibility Statement", description: `${business.name}'s commitment to an accessible website.` };

export default function AccessibilityPage() {
  return (
    <>
      <PageIntro eyebrow="Policy" title="Accessibility statement" />
      <section className="wrap section on-light prose" style={{ paddingTop: 32 }}>
        <p><span className="placeholder">[PLACEHOLDER: carry over the statement from humblepropertyintegritygroup.com/accessibility-statement]</span></p>
        <p>This site is built to WCAG 2.1 AA: readable contrast on every text colour, full keyboard use with a visible focus ring, labelled form fields, large tap targets, and reduced motion when your device asks for it.</p>
        <p>If anything is hard to use, call <a href={business.phoneHref}>{business.phone}</a> or email <a href={business.emailHref}>{business.email}</a> and we’ll help directly.</p>
      </section>
    </>
  );
}

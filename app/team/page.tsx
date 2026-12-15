import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { Photo } from "@/components/photo";
import { team } from "@/data/team";

export const metadata: Metadata = {
  alternates: { canonical: "/team" },
  title: "Meet the Team",
  description: "April Knight (LCAM, CPO) and the Humble Property Integrity Group team: community association management, operations, maintenance, administrative and customer support.",
};

export default function TeamPage() {
  return (
    <>
      <PageIntro eyebrow="Meet the team" title="People who understand your community." lead="Humble Property Integrity Group is a team of dynamic professionals who understand your community needs." />
      <section className="wrap section on-light" style={{ paddingTop: 32 }}>
        <div className="team-grid">
          {team.map((m) => (
            <article key={m.slug} id={m.slug} className={`member${m.lead ? " member-lead" : ""}`}>
              <div className="member-photo">
                <Photo src={m.photo} alt={m.name} sizes={m.lead ? "(min-width: 900px) 38vw, 100vw" : "(min-width: 900px) 25vw, 100vw"} />
              </div>
              <div className="member-body">
                <p className="member-role">{m.role}</p>
                <h2 style={{ fontSize: m.lead ? "clamp(30px, 4vw, 48px)" : 26 }}>{m.name}</h2>
                <p className="muted">{m.bio}</p>
                {m.lead ? (
                  <div className="hero-actions" style={{ marginTop: 14 }}>
                    <Link href="/consult" className="btn btn-navy">Talk to April <ArrowRight size={18} aria-hidden="true" /></Link>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

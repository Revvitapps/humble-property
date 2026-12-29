import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";
import { RevvStay, SoftwareSteps, softwareConsult } from "@/components/software-parts";
import { WatchVideo } from "@/components/watch-video";
import { cloudWorkforce as tcw } from "@/data/cloud-workforce";
import { software } from "@/data/software";

export const metadata: Metadata = {
  title: "Property management software",
  description: tcw.lead,
  alternates: { canonical: "/software" },
  robots: { index: false, follow: false },
};

/** The RevvedUp software page: led by April's own video, over a silent loop cut from it, with Revv Stay below. */
export default function RevvedUpSoftwarePage() {
  return (
    <>
      <div className="film-hero film-service film-software on-dark">
        <Film name="software" still={<Still name="software" />} />
        <section className="wrap service-copy">
          <p className="eyebrow">{tcw.eyebrow}</p>
          <h1>{tcw.title}</h1>
          <p className="tagline">{tcw.lead}</p>
          <div className="hero-actions">
            <WatchVideo title="The Cloud Workforce" {...tcw.video} />
            <Link href={softwareConsult} className="btn btn-ghost">Ask for a walkthrough <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <details>
            <summary>Read what the video says</summary>
            {tcw.transcript.map((p) => <p key={p}>{p}</p>)}
          </details>
          {!tcw.confirmedByClient && <p><span className="placeholder">[TO CONFIRM: April to approve this video and wording before launch]</span></p>}
        </section>
      </div>

      <section className="wrap section on-light" aria-labelledby="tcw-h">
        <p className="eyebrow center-desk">What it covers</p>
        <h2 id="tcw-h" className="funnel-h center-desk">For associations, in one place.</h2>
        <p className="center-desk funnel-sub">Screens from the video, showing a demo association.</p>
        <ul className="modules">
          {tcw.modules.map((m, i) => (
            <li key={m.title} className="card module">
              <div className="module-shot">
                <Image src={m.image} alt={`The Cloud Workforce ${m.title.toLowerCase()} screen, with demo data`} width={1600} height={1000} sizes="(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw" />
              </div>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section on-dark center-desk" style={{ paddingBottom: "clamp(24px, 3vw, 48px)" }}>
        <p className="eyebrow">For rentals</p>
        <h2 className="funnel-h" style={{ color: "var(--sage)", marginBottom: 18 }}>{software.title}</h2>
        <p style={{ maxWidth: "52ch", fontSize: "clamp(17px, 1.4vw, 22px)" }}>{software.lead}</p>
      </section>
      <RevvStay />
      <SoftwareSteps />
    </>
  );
}

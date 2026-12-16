import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { intro } from "@/data/intro";

/**
 * The home intro. It fills the first screen on its own: the questions pop in
 * one on top of another into a growing pile while the count climbs, then the
 * closing line and the call to action arrive. The rest of the page is only
 * revealed by scrolling (components/reveal.tsx). All of it is CSS, so it reads
 * in full without JavaScript and sits still under reduced motion.
 */
export function HomeIntro() {
  const total = intro.questions.length;
  return (
    <section className="intro on-dark wrap" style={{ "--total": total } as CSSProperties}>
      <div className="intro-copy">
        <p className="eyebrow">{intro.eyebrow}</p>
        <h1>{intro.title}</h1>
        <p className="intro-count"><span className="intro-num" aria-hidden="true" /><span className="sr-only">{total}</span> <span className="intro-count-label">{intro.countLabel}</span></p>
        <div className="intro-close">
          <p>{intro.close}</p>
          <div className="intro-actions">
            <Link href="/consult" className="btn btn-sage">{intro.cta} <ArrowRight size={18} aria-hidden="true" /></Link>
            <a href="#property-check" className="intro-cue">{intro.cue} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
      <ul className="intro-pile">
        {intro.questions.map((q, i) => (
          <li key={q} style={{ "--i": i } as CSSProperties}>{q}</li>
        ))}
      </ul>
    </section>
  );
}

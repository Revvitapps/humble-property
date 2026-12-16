"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { intro } from "@/data/intro";

const SEEN = "hpig-intro";
const LEAD = 500; // ms before the first question, as in globals.css (--lead)
const STEP = 130; // ms between questions (--step)
const CLEAR = 1200; // ms for the questions to fly off and the layer to fade
const HOLD = 700; // ms the page stays locked after that

/**
 * The home intro: a layer over the hero. The questions heap up one on top of
 * another while the count climbs, hold there, and on the first scroll or click
 * (wheel, swipe, key, or a click anywhere on it) they all clear away to the property check
 * underneath (Matthew, 2026-12-16). It plays once per session. The layer only
 * exists when scripts run and motion is allowed (see globals.css), so without
 * either the page simply opens on the hero.
 */
export function HomeIntro() {
  const total = intro.questions.length;
  const root = useRef<HTMLElement>(null);
  const born = useRef(0);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const [shown, setShown] = useState(total);

  const done = useRef(false);
  const clear = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setShown(Math.max(0, Math.floor((performance.now() - born.current - LEAD) / STEP) + 1));
    setOut(true);
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode */ }
    document.documentElement.dataset.intro = "out";
    window.setTimeout(() => setGone(true), CLEAR);
    // The page stays still a moment longer, so the scroll that cleared the layer does not carry past the hero.
    window.setTimeout(() => { document.documentElement.dataset.intro = "seen"; }, CLEAR + HOLD);
  }, []);

  useEffect(() => {
    born.current = performance.now();
    const el = root.current;
    if (!el || getComputedStyle(el).display === "none") return; // no layer: reduced motion or already seen
    const keys = new Set(["ArrowDown", "PageDown", " ", "Enter", "Escape", "End"]);
    const onKey = (e: KeyboardEvent) => { if (keys.has(e.key)) clear(); };
    window.addEventListener("wheel", clear, { passive: true, once: true });
    window.addEventListener("touchmove", clear, { passive: true, once: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", clear);
      window.removeEventListener("touchmove", clear);
      window.removeEventListener("keydown", onKey);
      document.documentElement.dataset.intro = "seen"; // leaving the page never leaves scrolling locked
    };
  }, [clear]);

  if (gone) return null;
  return (
    <section ref={root} className={`intro on-dark wrap${out ? " intro-out" : ""}`} aria-label="What a rental asks of you" onClick={clear} style={{ "--total": total } as CSSProperties}>
      <div className="intro-copy">
        <p className="intro-count"><span className="intro-num" aria-hidden="true" /><span className="sr-only">{total}</span><span>{intro.countLabel}</span></p>
        <div className="intro-close">
          <p>{intro.close}</p>
          <button type="button" className="intro-cue" onClick={clear}>{intro.cue} <ArrowDown size={16} aria-hidden="true" /></button>
        </div>
      </div>
      <ul className="intro-pile">
        {intro.questions.map((q, i) => (
          <li key={q} className={out && i >= shown ? "unborn" : undefined} style={{ "--i": i } as CSSProperties}>{q}</li>
        ))}
      </ul>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Pause, Play } from "lucide-react";
import { business } from "@/data/business";
import type { Service } from "@/data/services";
import type { TeamMember } from "@/data/team";
import { SHOTS } from "./shots";

const LAST = 7; // stop 0 is the overview, 1 to 6 the services, 7 the result
const SETTLE = 600; // ms between the still being painted and the first clip being asked for
const REST = 1200; // ms a shot rests on its last frame before the film moves on
const LONGEST = 9500; // ms: move on by the clock when a clip cannot play (iPhone Low Power Mode, slow network)
const NEXT_AFTER = 700; // ms: long enough to see the tick land before moving along

/** True when the film may run, false when the page is the plain list (reduced motion, Save-Data, no scripts). */
const moving = () => !document.documentElement.dataset.lite && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The RevvedUp hero: the property check as a film of one property, a shot for
 * each gap. It plays by itself, moves on by itself and ends on the same
 * pre-filled consultation as the standard hero.
 *
 * The words and buttons are ordinary page content over a still picture. Clips
 * are fetched after the page has loaded, only the current one and its neighbours; if
 * they never arrive, the stills change in their place.
 */
export function Tour({ services, lead, stills }: { services: Service[]; lead: TeamMember; stills: ReactNode[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [shape, setShape] = useState<"wide" | "tall" | null>(null); // null until the page has loaded and may move
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(true);
  const [busy, setBusy] = useState(false); // pointing at or tabbing through the words: do not pull them away
  const [ready, setReady] = useState<Record<string, true>>({}); // shots whose still or clip has arrived
  const [shown, setShown] = useState(0); // the shot on screen: it stays up until the next one has arrived
  const [rolling, setRolling] = useState(false); // the first clip is playing, so the next may be fetched
  const [looped, setLooped] = useState(false); // been round once, so the last shot is fading out under the first
  const first = lead.name.split(" ")[0];
  const running = shape !== null && playing && seen;
  if (shown !== active && ready[active]) setShown(active);

  const go = useCallback((stop: number) => setActive(Math.min(LAST, Math.max(0, stop))), []);

  // Wait for the page to finish before asking for any film.
  useEffect(() => {
    const view = stage.current;
    if (!view) return;
    navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: "hpig:keep", page: location.pathname, poster: view.querySelector("img")?.currentSrc })).catch(() => {});
    if (!moving()) return;
    const wide = window.matchMedia("(min-width: 900px)");
    const pick = () => setShape(wide.matches ? "wide" : "tall");
    // The opening still is painted first, then the film waits for a quiet moment.
    let gone = false, timer = 0;
    const start = () => {
      const still = view.querySelector("img");
      Promise.resolve(still?.decode()).catch(() => {}).then(() => { if (!gone) timer = window.setTimeout(pick, SETTLE); });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const turn = () => setShape((now) => now && (wide.matches ? "wide" : "tall"));
    wide.addEventListener("change", turn);
    let near = true;
    const look = () => setSeen(near && !document.hidden);
    const watch = new IntersectionObserver(([e]) => { near = e.intersectionRatio > 0.35; look(); }, { threshold: [0, 0.35, 0.7] });
    watch.observe(view);
    document.addEventListener("visibilitychange", look);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      wide.removeEventListener("change", turn);
      document.removeEventListener("visibilitychange", look);
      watch.disconnect();
    };
  }, []);

  // The current shot plays, from the top when it is a new one; the others hold their frame.
  const started = useRef("");
  useEffect(() => {
    clips.current.forEach((clip, i) => {
      if (clip && !(i === active && running)) clip.pause();
    });
    const clip = clips.current[active], now = `${active} ${shape}`;
    if (!clip || !running) return;
    if (started.current !== now) clip.currentTime = 0;
    else if (clip.ended) return;
    started.current = now;
    clip.play().catch(() => {}); // refused: the still stays
  }, [active, running, shape]);

  // Move on when the clip has finished, or by the clock if it never played.
  useEffect(() => {
    if (!running || busy) return;
    if (active === LAST && picked.length > 0) return; // their list and the way to send it stay up
    const clip = clips.current[active];
    const next = () => {
      if (active === LAST) setLooped(true);
      setActive((now) => (now === active ? (active === LAST ? 0 : active + 1) : now));
    };
    let rest = 0;
    const done = () => { window.clearTimeout(limit); rest = window.setTimeout(next, REST); };
    const limit = window.setTimeout(next, LONGEST);
    if (clip?.ended) done();
    else clip?.addEventListener("ended", done, { once: true });
    return () => { window.clearTimeout(limit); window.clearTimeout(rest); clip?.removeEventListener("ended", done); };
  }, [active, running, busy, picked.length]);

  const tick = (slug: string, stop: number) => {
    const on = !picked.includes(slug);
    setPicked((now) => (on ? [...now, slug] : now.filter((x) => x !== slug)));
    // A tap always moves things forward, unless the visitor has already moved on.
    if (on && shape) window.setTimeout(() => setActive((now) => (now === stop ? stop + 1 : now)), NEXT_AFTER);
  };

  const onKey = (e: KeyboardEvent) => {
    if (!shape) return;
    if (e.key === "ArrowRight") go(active + 1);
    if (e.key === "ArrowLeft") go(active - 1);
  };

  const chosen = services.filter((s) => picked.includes(s.slug));
  const n = chosen.length;
  const href = n ? `/consult?service=${chosen.map((s) => s.slug).join(",")}` : "/consult";
  const step = (i: number) => ({ className: "tour-step", "data-on": active === i });

  return (
    <section className="tour on-dark" id="property-check" aria-label="Your property check" onKeyDown={onKey}>
      <a href="#after-tour" className="tour-skip">Skip the film</a>
      <div ref={stage} className="tour-stage" data-end={active === LAST && picked.length > 2}>
        <div className="tour-film" aria-hidden="true">
          {stills.map((still, i) => {
            // The first still is in the page from the start; the rest arrive one shot ahead and leave one behind.
            const near = shape !== null && (i === active || i === active + 1 || i === active - 1 || i === shown || (looped && active === 0 && i === LAST));
            return (
              <div key={SHOTS[i]} className="tour-shot" data-on={shown === i}
                onLoadCapture={() => setReady((now) => (now[i] ? now : { ...now, [i]: true }))}>
                {(i === 0 || near) && still}
                {near && (i === active || rolling) && (
                  <video ref={(el) => { clips.current[i] = el; }} key={shape} src={`/signature/${SHOTS[i]}-${shape}.mp4`} muted playsInline preload="auto" disablePictureInPicture tabIndex={-1}
                    onPlaying={(e) => { e.currentTarget.dataset.live = "true"; setRolling(true); setReady((now) => (now[i] ? now : { ...now, [i]: true })); }} />
                )}
              </div>
            );
          })}
        </div>
        <div className="tour-shade" aria-hidden="true" />
        <div className="tour-copy" onPointerEnter={(e) => { if (e.pointerType === "mouse") setBusy(true); }} onPointerLeave={() => setBusy(false)}
          onFocus={(e) => { if (e.target.matches(":focus-visible")) setBusy(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setBusy(false); }}>
          <div className="tour-steps">
            <div {...step(0)}>
              <p className="eyebrow">For owners and boards in Northwest Florida</p>
              <h1>Is your property working as hard as you are?</h1>
              <p className="tour-lede">When most of the building is rented most of the year, the gaps show up in season. Tick what yours is missing.</p>
              <div className="hero-actions tour-only">
                <button type="button" className="btn btn-sage" onClick={() => go(1)}>Check your property <ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            </div>
            {services.map((s, i) => {
              const on = picked.includes(s.slug);
              return (
                <div key={s.slug} {...step(i + 1)}>
                  <p className="eyebrow">{s.number} · {s.title}</p>
                  <h2>{s.gap}</h2>
                  <p className="tour-lede">{s.short}</p>
                  <div className="hero-actions">
                    <button type="button" className="btn tour-tick" aria-pressed={on} onClick={() => tick(s.slug, i + 1)}>
                      <span className="gap-box" aria-hidden="true">{on ? <Check size={16} strokeWidth={3} /> : null}</span>
                      {on ? "Ticked" : "Tick this gap"}<span className="sr-only">: {s.gap}</span>
                    </button>
                    <Link href={`/services/${s.slug}`} className="btn btn-ghost">See the service<span className="sr-only">: {s.title}</span></Link>
                  </div>
                </div>
              );
            })}
            <div {...step(LAST)}>
              <p className="eyebrow">Your property check</p>
              <h2 aria-live="polite">{n === 0 ? "Nothing missing? Let’s make sure." : n === 1 ? "1 gap we can close" : `${n} gaps we can close`}</h2>
              {n > 0 && <ul className="tour-list">{chosen.map((s) => <li key={s.slug}><span>{s.number}</span>{s.title}</li>)}</ul>}
              <div className="hero-actions">
                <Link href={href} className="btn btn-sage">{n === 0 ? "Request a free consultation" : n === 1 ? `Send this gap to ${first}` : `Send these ${n} gaps to ${first}`} <ArrowRight size={18} aria-hidden="true" /></Link>
              </div>
              <p className="tour-small">{business.consultOffer}</p>
            </div>
          </div>
          <div className="tour-nav tour-only">
            <button type="button" className="tour-arrow" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the film" : "Play the film"}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
            <button type="button" className="tour-arrow" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous shot"><ArrowLeft size={20} aria-hidden="true" /></button>
            <div className="tour-dots" role="img" aria-label={active === 0 ? "Start of the film" : active === LAST ? "End of the film" : `Shot ${active} of ${services.length}`}>
              {services.map((s, i) => <span key={s.slug} data-on={active === i + 1} data-lit={picked.includes(s.slug)} />)}
            </div>
            <button type="button" className="tour-arrow" onClick={() => go(active + 1)} disabled={active === LAST} aria-label="Next shot"><ArrowRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <p className="tour-note">Illustration, not a real property</p>
      </div>
      <div id="after-tour" tabIndex={-1} />
    </section>
  );
}

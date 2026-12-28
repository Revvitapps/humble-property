"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { business } from "@/data/business";
import type { Service } from "@/data/services";
import type { TeamMember } from "@/data/team";
import type { TourScene } from "./scene";

const LAST = 7; // stop 0 is the overview, 1 to 6 the services, 7 the result
const NEXT_AFTER = 1300; // ms: long enough to see the lights come on before moving along

/** True when the walk is running, false when the page is the plain list (reduced motion, Save-Data, no scripts). */
const walking = () => !document.documentElement.dataset.lite && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * True when the device has a graphics chip to draw with. Without one the browser
 * would draw on the processor and the walk would stutter, so those visitors keep
 * the still and never download the 3D. The automated checks run on machines like
 * that and opt in with localStorage "hpig-3d" = "on".
 */
function canDraw() {
  try { if (localStorage.getItem("hpig-3d") === "on") return true; } catch { /* private mode */ }
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // Not every browser honours the flag, so read the name of the chip as well.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip);
}

/**
 * The RevvedUp hero: the property check as a walk around a small 3D property.
 * Scrolling moves from one gap to the next, ticking one switches its lights on,
 * and the walk ends on the same pre-filled consultation as the standard hero.
 *
 * The words and buttons are ordinary page content over a still poster. The 3D
 * scene is fetched after the page has loaded and fades in on top; if it never
 * arrives, everything here still works.
 */
export function Tour({ services, lead, poster }: { services: Service[]; lead: TeamMember; poster: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<TourScene | null>(null);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const lit = useRef<boolean[]>([]);
  const first = lead.name.split(" ")[0];

  const position = useCallback(() => {
    const el = root.current, view = stage.current;
    if (!el || !view) return 0;
    const run = el.offsetHeight - view.offsetHeight;
    return run > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / run)) * LAST : 0;
  }, []);

  const go = useCallback((stop: number) => {
    const el = root.current, view = stage.current;
    if (!el || !view) return;
    const to = Math.min(LAST, Math.max(0, stop));
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((el.offsetHeight - view.offsetHeight) * to) / LAST, behavior: "smooth" });
  }, []);

  // Which words are showing follows the scroll, with or without the 3D.
  useEffect(() => {
    let frame = 0;
    const read = () => { frame = 0; const p = position(); setActive(Math.round(p)); scene.current?.goTo(p); };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [position]);

  useEffect(() => {
    lit.current = services.map((s) => picked.includes(s.slug));
    scene.current?.light(lit.current);
  }, [picked, services]);

  // Fetch and start the scene once the page has loaded and gone quiet.
  useEffect(() => {
    const view = stage.current, surface = canvas.current;
    if (!view || !surface) return;
    navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: "hpig:keep", page: location.pathname, poster: view.querySelector("img")?.currentSrc })).catch(() => {});
    if (!walking()) return;
    let off = false, idle = 0;
    const watchers: { disconnect(): void }[] = [];
    const start = async () => {
      if (off || !canDraw()) return;
      try {
        const { createTourScene } = await import("./scene");
        if (off) return;
        const made = await createTourScene(surface, {
          onIdle: (still) => { view.dataset.still = String(still); if (still) view.dataset.live = "true"; },
          onLost: () => { delete view.dataset.live; scene.current = null; },
        });
        if (off) { made.dispose(); return; }
        scene.current = made;
        made.light(lit.current);
        made.goTo(position(), true);
        const seen = new IntersectionObserver(([e]) => made.pause(!e.isIntersecting));
        seen.observe(view);
        const sized = new ResizeObserver(() => made.resize());
        sized.observe(view);
        watchers.push(seen, sized);
      } catch { /* no WebGL, or the file did not arrive: the poster stays */ }
    };
    const quiet = () => { idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 300); };
    if (document.readyState === "complete") quiet();
    else window.addEventListener("load", quiet, { once: true });
    return () => {
      off = true;
      window.removeEventListener("load", quiet);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle);
      watchers.forEach((w) => w.disconnect());
      scene.current?.dispose();
      scene.current = null;
    };
  }, [position]);

  const tick = (slug: string, stop: number) => {
    const on = !picked.includes(slug);
    setPicked((now) => (on ? [...now, slug] : now.filter((x) => x !== slug)));
    // A tap always moves things forward, unless the visitor has already moved on.
    if (on && walking()) window.setTimeout(() => { if (Math.round(position()) === stop) go(stop + 1); }, NEXT_AFTER);
  };

  const onKey = (e: KeyboardEvent) => {
    if (!walking()) return;
    if (e.key === "ArrowRight") go(active + 1);
    if (e.key === "ArrowLeft") go(active - 1);
  };

  // Dragging sideways looks around; up and down still scrolls (touch-action: pan-y).
  const from = useRef<number | null>(null);
  const grab = (e: PointerEvent) => { from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const drag = (e: PointerEvent) => {
    if (from.current === null) return;
    const share = (from.current - e.clientX) / e.currentTarget.clientWidth;
    scene.current?.turn(Math.max(-0.5, Math.min(0.5, share * 1.2)));
  };
  const release = () => { from.current = null; scene.current?.turn(0); };

  const chosen = services.filter((s) => picked.includes(s.slug));
  const n = chosen.length;
  const href = n ? `/consult?service=${chosen.map((s) => s.slug).join(",")}` : "/consult";
  const step = (i: number) => ({ className: "tour-step", "data-on": active === i });

  return (
    <section ref={root} className="tour on-dark" id="property-check" aria-label="Your property check" onKeyDown={onKey} style={{ "--stops": LAST } as CSSProperties}>
      <a href="#after-tour" className="tour-skip">Skip the walk</a>
      <div ref={stage} className="tour-stage" data-end={active === LAST && picked.length > 2}>
        {poster}
        <canvas ref={canvas} className="tour-canvas" aria-hidden="true" onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} />
        <div className="tour-shade" aria-hidden="true" />
        <div className="tour-copy">
          <div className="tour-steps">
            <div {...step(0)}>
              <p className="eyebrow">For owners and boards in Northwest Florida</p>
              <h1>Is your property working as hard as you are?</h1>
              <p className="tour-lede">When most of the building is rented most of the year, the gaps show up in season. Tick what yours is missing.</p>
              <div className="hero-actions tour-only">
                <button type="button" className="btn btn-sage" onClick={() => go(1)}>Walk the property <ArrowDown size={18} aria-hidden="true" /></button>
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
            <button type="button" className="tour-arrow" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous stop"><ArrowLeft size={20} aria-hidden="true" /></button>
            <div className="tour-dots" role="img" aria-label={active === 0 ? "Start of the walk" : active === LAST ? "End of the walk" : `Stop ${active} of ${services.length}`}>
              {services.map((s, i) => <span key={s.slug} data-on={active === i + 1} data-lit={picked.includes(s.slug)} />)}
            </div>
            <button type="button" className="tour-arrow" onClick={() => go(active + 1)} disabled={active === LAST} aria-label="Next stop"><ArrowRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <p className="tour-note">Illustration, not a real property</p>
      </div>
      <div id="after-tour" tabIndex={-1} />
    </section>
  );
}

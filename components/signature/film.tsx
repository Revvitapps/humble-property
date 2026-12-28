"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

const SETTLE = 500; // ms between the still being painted and the film being asked for

/** True when the film may run (not under reduced motion or Save-Data). */
const moving = () => !document.documentElement.dataset.lite && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The film behind the RevvedUp home: one unbroken loop that plays by itself
 * and never rests. The still is in the page from the start and stays in its
 * place whenever the film cannot run (iPhone Low Power Mode, slow network).
 */
export function Film({ still }: { still: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [shape, setShape] = useState<"wide" | "tall" | null>(null); // null until the page has loaded and may move
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(true);
  const [live, setLive] = useState(false);

  // Wait for the page and the still, then for a quiet moment.
  useEffect(() => {
    const view = box.current;
    if (!view) return;
    navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: "hpig:keep", page: location.pathname, poster: view.querySelector("img")?.currentSrc })).catch(() => {});
    if (!moving()) return;
    const wide = window.matchMedia("(min-width: 900px)");
    const pick = () => setShape(wide.matches ? "wide" : "tall");
    const turn = () => setShape((now) => now && (wide.matches ? "wide" : "tall"));
    let gone = false, timer = 0;
    const start = () => {
      Promise.resolve(view.querySelector("img")?.decode()).catch(() => {}).then(() => { if (!gone) timer = window.setTimeout(pick, SETTLE); });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    wide.addEventListener("change", turn);
    let near = true;
    const look = () => setSeen(near && !document.hidden);
    const watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; look(); });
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

  useEffect(() => {
    const el = film.current;
    if (!el) return;
    if (playing && seen) el.play().catch(() => {}); // refused: the still stays
    else el.pause();
  }, [shape, playing, seen]);

  return (
    <>
      <div ref={box} className="film" aria-hidden="true">
        {still}
        {shape && (
          <video ref={film} key={shape} src={`/signature/film-${shape}.mp4`} data-live={live || undefined} muted loop playsInline preload="auto" disablePictureInPicture tabIndex={-1} onPlaying={() => setLive(true)} />
        )}
        <div className="film-shade" />
      </div>
      <div className="film-note">
        <span>Illustration, not a real property</span>
        {shape && (
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the film" : "Play the film"}>
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </>
  );
}

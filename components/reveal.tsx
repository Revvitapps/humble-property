"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll reveal: each section below the fold glides up into place as it enters
 * the viewport, and the cards inside it follow in a short stagger. Sections
 * already on screen are left alone, nothing is hidden without JavaScript, and
 * it is skipped entirely under prefers-reduced-motion.
 *
 * Nothing moves when the page comes in (Matthew, preview comment 2026-12-16):
 * the reveal waits for the visitor's first movement (mouse, wheel, touch or
 * key), so a section sitting at the fold stays still until then. A section
 * marked `rv-hold` is revealed this way even when it is in view on arrival.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const blocks = [...document.querySelectorAll<HTMLElement>("#main > section, #main > div:not(.film-hero) > section, footer.site-footer")];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -24% 0px", threshold: 0.05 }); // a bit of scroll first, then it floats in
    for (const el of blocks) {
      if (el.classList.contains("rv")) continue;
      // Already in view: leave it alone, unless it is a held section (.rv-hold), which starts hidden.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9 && !el.classList.contains("rv-hold")) continue;
      el.classList.add("rv");
    }
    const inputs = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown"] as const;
    const start = () => {
      // While the home intro layer is up or clearing, the page under it stays still, so its
      // sections are not revealed unseen; the first movement after it has gone starts them.
      const layer = document.querySelector<HTMLElement>(".intro");
      if ((layer && getComputedStyle(layer).display !== "none") || document.documentElement.dataset.intro === "out") return;
      for (const t of inputs) window.removeEventListener(t, start);
      for (const el of blocks) if (el.classList.contains("rv") && !el.classList.contains("rv-in")) io.observe(el);
    };
    for (const t of inputs) window.addEventListener(t, start, { passive: true });
    return () => {
      for (const t of inputs) window.removeEventListener(t, start);
      io.disconnect();
    };
  }, [pathname]);
  return null;
}

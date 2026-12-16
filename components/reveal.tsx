"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll reveal: each section below the fold glides up into place as it enters
 * the viewport, and the cards inside it follow in a short stagger. Sections
 * already on screen are left alone, nothing is hidden without JavaScript, and
 * it is skipped entirely under prefers-reduced-motion.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const blocks = [...document.querySelectorAll<HTMLElement>("#main > section, #main > div > section, footer.site-footer")];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
    for (const el of blocks) {
      if (el.classList.contains("rv")) continue;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) continue; // already in view
      el.classList.add("rv");
      io.observe(el);
    }
    return () => io.disconnect();
  }, [pathname]);
  return null;
}

"use client";
import { useEffect, useRef, useState } from "react";
import { serviceMap } from "@/data/service-map";

/**
 * The service area as a real map: the six counties drawn from Census outlines,
 * traced in one after another when the map scrolls into view. Hover, tap or
 * tab to a county to light it up. The chips under the map are the accessible
 * controls; the drawing itself is one labelled image. With `tour` the counties
 * then light up one by one, west to east, once; touching the map ends that.
 * It listens for movement, not entry, so a mouse at rest where the map appears
 * does not count.
 */
export function ServiceMap({ tour = false }: { tour?: boolean }) {
  const [active, light] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const setActive = (name: string | null) => { light(name); if (name) setTouched(true); };
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const names = serviceMap.counties.map((c) => c.name);
  return (
    <div ref={ref} className="smap" data-seen={seen} data-active={active ? "true" : "false"} data-tour={tour ? (touched ? "done" : "on") : undefined}>
      <svg viewBox={`0 0 ${serviceMap.width} ${serviceMap.height}`} role="img" aria-label={`Map of Northwest Florida showing the six counties served: ${names.join(", ")}.`}>
        <g className="smap-context">
          {serviceMap.context.map((d, i) => <path key={i} d={d} />)}
        </g>
        <text className="smap-gulf" x="420" y="470">Gulf of Mexico</text>
        <g className="smap-counties">
          {serviceMap.counties.map((c, i) => (
            <path key={c.name} d={c.d} pathLength={1} data-on={active === c.name} style={{ "--i": i } as React.CSSProperties}
              onPointerMove={() => { if (active !== c.name) setActive(c.name); }} onPointerLeave={() => setActive(null)} onClick={() => setActive(c.name)} />
          ))}
        </g>
        <g className="smap-labels" aria-hidden="true">
          {serviceMap.counties.map((c, i) => (
            <text key={c.name} x={c.c[0]} y={c.c[1]} data-on={active === c.name} style={{ "--i": i } as React.CSSProperties}>{c.name}</text>
          ))}
        </g>
      </svg>
      <ul className="smap-chips">
        {serviceMap.counties.map((c, i) => (
          <li key={c.name} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" aria-pressed={active === c.name} onClick={() => setActive(active === c.name ? null : c.name)}
              onFocus={() => setActive(c.name)} onPointerMove={() => { if (active !== c.name) setActive(c.name); }} onPointerLeave={() => setActive(null)}>
              {c.name}<span> County</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { RevvLink } from "@/components/revv-switch";
import { serviceMap } from "@/data/service-map";

/** Where each county's name sits in the Gulf, outside the land, with a leader to its dot. */
const labels: Record<string, { dot: [number, number]; at: [number, number] }> = {
  Escambia: { dot: [147, 175], at: [112, 404] },
  "Santa Rosa": { dot: [263, 160], at: [262, 474] },
  Okaloosa: { dot: [410, 160], at: [424, 404] },
  Walton: { dot: [553, 180], at: [566, 474] },
  Bay: { dot: [740, 321], at: [622, 548] },
  Gulf: { dot: [873, 445], at: [744, 618] },
};

/** The small footer map: the six counties, named outside the land. Links to the full map. */
export function FooterMap() {
  const names = serviceMap.counties.map((c) => c.name);
  return (
    <RevvLink href="/service-area" className="fmap" aria-label={`Service area map: ${names.join(", ")} counties`}>
      <svg viewBox={`0 0 ${serviceMap.width} ${serviceMap.height + 10}`} aria-hidden="true">
        <g className="fmap-context">{serviceMap.context.map((d, i) => <path key={i} d={d} />)}</g>
        <g className="fmap-land">{serviceMap.counties.map((c) => <path key={c.name} d={c.d} />)}</g>
        <g className="fmap-leaders">
          {names.map((n) => <line key={n} x1={labels[n].dot[0]} y1={labels[n].dot[1]} x2={labels[n].at[0]} y2={labels[n].at[1] - 34} />)}
        </g>
        <g className="fmap-dots">{names.map((n) => <circle key={n} cx={labels[n].dot[0]} cy={labels[n].dot[1]} r={9} />)}</g>
        <g className="fmap-names">{names.map((n) => <text key={n} x={labels[n].at[0]} y={labels[n].at[1]}>{n}</text>)}</g>
      </svg>
    </RevvLink>
  );
}

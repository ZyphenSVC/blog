import data from "@/public/maps/athens.json";
import type { Step } from "@/lib/lab/routes";

const { streets, vertices, background } = data;
const lines = streets.map(s => "M" + s.points.map(pair => pair.join(",")).join(" "));
const labelSegments = [0, 8, 17, 26, 35, 27, 3, 13, 24, 16];
const name = (id: number) => vertices[id].name;

// Streets can bend between intersections. Follow the polyline to its halfway point.
const midpoints = streets.map(({ points }) => {
  const spans = points.slice(1).map(([x, y], i) => {
    const dx = x - points[i][0];
    const dy = y - points[i][1];
    return { dx, dy, length: Math.hypot(dx, dy) };
  });
  let remaining = spans.reduce((sum, span) => sum + span.length, 0) / 2;
  for (const [i, { dx, dy, length }] of spans.entries()) {
    if (remaining <= length) {
      const x = points[i][0] + dx * remaining / length;
      const y = points[i][1] + dy * remaining / length;
      return { x: +x.toFixed(1), y: +y.toFixed(1), angle: Math.round(Math.atan2(dy, dx) * 180 / Math.PI) };
    }
    remaining -= length;
  }
  throw new Error("Empty street geometry");
});

export const actions = ["Move A", "Move B", "Closures"] as const;
export type Action = typeof actions[number];

type MapProps = {
  a: number; b: number; action: Action; blocked: number[]; route: Step[]; step: number | null;
  choose: (node: number) => void; toggle: (id: number) => void;
};

function Background() {
  return (
    <g aria-hidden="true">
      <path className="map-park" d={background.parks} />
      <path className="map-building" d={background.buildings} />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path className="map-minor" d={background.minor} />
        <path className="map-road" d={background.roads} />
        <path className="map-network" d={lines.join("")} />
      </g>
      {labelSegments.map(id => {
        const { x, y, angle } = midpoints[id];
        const { street } = streets[id];
        const label = angle > 45 ? street.split(" ")[0] : street;
        return <text key={id} transform={`translate(${x} ${y}) rotate(${angle})`} y="-15">{label}</text>;
      })}
      <text x="490" y="268" className="map-place" transform="rotate(-15 490 268)">City Hall</text>
      <text x="650" y="562" className="map-place" transform="rotate(-15 650 562)">UGA NORTH CAMPUS</text>
      <path d="M877 90l10 -30 10 30 -10 -6Z" fill="var(--text)" />
      <text x="887" y="52">N</text>
      <path d="M214 568v6h100v-6" fill="none" stroke="var(--muted)" strokeWidth="2"/>
      <text x="264" y="558">100 m</text>
    </g>
  );
}

export function StreetMap({ a, b, action, blocked, route, step, choose, toggle }: MapProps) {
  const closures = action === "Closures";
  const turn = route.findIndex(edge => edge.to === b);
  return (
    <figure className="street-map">
      <svg viewBox="178 -10 752 620" role="group" aria-label="Map of downtown Athens, Georgia">
        <Background />
        <g strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {route.map(({ id, from }, i) => {
            const { x, y, angle } = midpoints[id];
            const bearing = from === streets[id].a ? angle : angle + 180;
            const color = i <= turn ? "var(--mint)" : "var(--violet)";
            return (
              <g key={id} opacity={step === null || step === i ? 1 : .28}>
                <path d={lines[id]} stroke={color} />
                <path d="M-6 -6L2 0 -6 6" stroke="var(--map-ground)" strokeWidth="3"
                  transform={`translate(${x} ${y}) rotate(${bearing})`} />
              </g>
            );
          })}
          {blocked.map(id => {
            const { x, y } = midpoints[id];
            return <g key={id} stroke="var(--gold)">
              <path d={lines[id]} strokeDasharray="6 9" />
              <circle cx={x} cy={y} r="12" strokeWidth="3" fill="var(--map-ground)" />
              <path d={`M${x-5} ${y-5}l10 10m-10 0l10 -10`} strokeWidth="3" />
            </g>;
          })}
        </g>
        {vertices.map(({ x,y }, i) => {
          const marker = i === a ? "A" : i === b ? "B" : null;
          return (
            <g key={i} transform={`translate(${x} ${y})`} className={closures ? "" : "map-intersection"}
              role={closures ? undefined : "button"} tabIndex={closures ? undefined : 0}
              aria-label={closures ? undefined : `${action} to ${name(i)}`}
              onClick={() => { if (!closures) choose(i); }}
              onKeyDown={e => {
                if (!closures && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(i); }
              }}>
              <title>{name(i)}</title>
              <circle r="32" fill="transparent" />
              <circle r={marker ? 20 : 7.5} fill={marker ? "var(--title)" : "var(--map-ground)"}
                stroke={marker ? "var(--map-ground)" : "var(--text)"} strokeWidth="3" />
              {marker && <text className="map-marker" y="8">{marker}</text>}
            </g>
          );
        })}
        {closures && streets.map(({ street, a, b }, id) => (
          <path key={id} d={lines[id]} className="map-closure" fill="none" role="button" tabIndex={0}
            aria-label={`${street}, ${name(a)} to ${name(b)}`} aria-pressed={blocked.includes(id)}
            onClick={() => toggle(id)}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(id); } }}>
            <title>{(blocked.includes(id) ? "Reopen " : "Close ") + street}</title>
          </path>
        ))}
      </svg>
      <figcaption>
        <span>Athens, GA</span>
        <a href={data.source}>{data.attribution}</a>
      </figcaption>
    </figure>
  );
}

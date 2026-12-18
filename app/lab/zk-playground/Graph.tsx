import { colors, edgeName, vertex, wheel, type Color, type Edge } from "@/lib/lab/coloring";

const coordinates = [[200,47], [332,123], [332,277], [200,353], [68,277], [68,123], [200,200]];

export function Graph({ shown, selected, paint, challenge }: {
  shown: (id: number) => Color | undefined;
  selected?: Edge;
  paint?: (id: number) => void;
  challenge?: (edge: Edge) => void;
}) {
  return (
    <figure className="proof-figure">
      <svg role="group" aria-label="Graph with seven vertices and twelve edges" viewBox="0 0 400 400">
        {wheel.map(edge => {
          const [a,b] = edge;
          const [x,y] = coordinates[a];
          const [x2,y2] = coordinates[b];
          const length = Math.round(Math.hypot(x2 - x, y2 - y));
          const angle = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
          const clash = shown(a) !== undefined && shown(a) === shown(b);
          return (
            <g key={edgeName(edge)} className="proof-edge" data-conflict={clash} data-active={edge === selected}
              role={challenge ? "button" : undefined} tabIndex={challenge ? 0 : undefined}
              aria-label={challenge ? "Challenge " + edgeName(edge) : undefined}
              onClick={() => challenge?.(edge)}
              onKeyDown={e => {
                if (challenge && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); challenge(edge); }
              }}>
              {challenge && (
                <rect x="32" y="-24" width={length - 64} height="48" fill="transparent"
                  transform={`translate(${x} ${y}) rotate(${angle.toFixed(2)})`} />
              )}
              <line x1={x} y1={y} x2={x2} y2={y2} className="proof-wire" />
            </g>
          );
        })}
        {coordinates.map(([x, y], i) => {
          const color = shown(i);
          const status = color === undefined ? "sealed" : colors[color];
          return (
            <g key={i} transform={`translate(${x} ${y})`} className="proof-vertex" data-color={color}
              role={paint ? "button" : "img"} tabIndex={paint ? 0 : undefined}
              aria-label={`${vertex(i)}, ${status}${paint ? ", change color" : ""}`}
              onClick={() => paint?.(i)}
              onKeyDown={e => {
                if (paint && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); paint(i); }
              }}>
              <circle r="31" />
              <text y="-1">{vertex(i)}</text>
              {color !== undefined ? <text y="16" className="proof-number">{color + 1}</text> :
                <path d="M-4 12v-2a4 4 0 0 1 8 0v2M-6 12h12v8H-6z" stroke="currentColor" strokeWidth="1.6" fill="none" />}
            </g>
          );
        })}
      </svg>
      <figcaption className="lab-legend">
        {colors.map((name, index) => <span key={name}><i data-color={index} />{index + 1} · {name}</span>)}
      </figcaption>
    </figure>
  );
}

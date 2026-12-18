import { useState } from "react";
import { mod, pointText, type Point, type Field, type Affine } from "@/lib/lab/curve";

type PlotProps = {
  p: Field; points: Affine[]; P: Point; Q: Point; result: Point; slope?: number;
  vertical: boolean; target: string; pick: (point: Affine) => void;
};

export function Plot({ p, points, P, Q, result, slope, vertical, target, pick }: PlotProps) {
  const [hovered, setHovered] = useState<Point>(null);
  const step = 360 / (p - 1);
  const x = (value: number) => 32 + value * step;
  const y = (value: number) => 380 - value * step;
  const range = Array.from({ length: p }, (_, i) => i);
  const ticks = range.filter(i => i % (p > 17 ? 4 : 2) === 0 || i === p - 1);
  const radius = Math.min(step * .28, 6);
  const onLine = P && slope !== undefined
    ? range.map(u => ({ x: u, y: mod(P.y + slope * (u - P.x), p) }))
    : P && vertical ? range.map(v => ({ x: P.x, y: v })) : [];

  return (
    <div className="lab-plot">
      <svg viewBox="0 0 416 416" role="group" aria-label={`Elliptic curve over the field of ${p} elements. Choose a point for ${target}.`}>
        <g aria-hidden="true">
          {ticks.map(i => (
            <g key={i}>
              <path className="plot-grid" d={`M ${x(i)} 20 V380 M32 ${y(i)} H392`} />
              <text x={x(i)} y="402" textAnchor="middle">{i}</text>
              <text x="18" y={y(i) + 4} textAnchor="end">{i}</text>
            </g>
          ))}
          <text x="404" y="402">x</text>
          <text x="10" y="10">y</text>
          {range.map(i => range.map(j => (
            <circle key={i*p+j} cx={x(i)} cy={y(j)} r="1.3" className="plot-lattice" />
          )))}
          {onLine.map((pt, i) => (
            <rect key={i} x={x(pt.x)-3} y={y(pt.y)-3} width="6" height="6" className="plot-line" />
          ))}
          {result && slope !== undefined && result.y !== 0 && (
            <line x1={x(result.x)} x2={x(result.x)} y1={y(result.y)} y2={y(mod(-result.y,p))}
              className="plot-reflection" strokeDasharray="4 4" />
          )}
        </g>
        {points.map(pt => {
          const name = pointText(pt);
          const isP = name === pointText(P);
          const isQ = name === pointText(Q);
          const isResult = name === pointText(result);
          const roles = [isP && "P", isQ && "Q", isResult && "result"].filter(Boolean).join(", ");
          return (
            <g key={name} transform={`translate(${x(pt.x)} ${y(pt.y)})`} className="plot-point"
              role="button" tabIndex={0} aria-label={`Set ${target} to ${name}${roles ? ", " + roles : ""}`}
              onClick={() => pick(pt)}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(pt); }
              }}
              onMouseEnter={() => setHovered(pt)} onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(pt)} onBlur={() => setHovered(null)}>
              <title>{roles ? roles + " " + name : name}</title>
              <circle r={Math.min(step/2, 14)} fill="transparent" />
              {isResult && <circle r={radius + 3} fill="none" stroke="var(--gold)" strokeWidth="1.8" />}
              <circle r={roles ? radius : radius * .76}
                fill={isP ? "var(--mint)" : isQ ? "var(--violet)" : isResult ? "var(--gold)" : "var(--text)"} />
              {isP && isQ && <circle r={radius / 2} fill="var(--violet)" />}
            </g>
          );
        })}
      </svg>
      <div className="lab-plot-caption">
        <span>Click a point to set {target}.</span>
        <span>{hovered ? pointText(hovered) : `${points.length} points + ∞`}</span>
      </div>
    </div>
  );
}

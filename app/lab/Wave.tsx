"use client";

import { useEffect, useRef } from "react";

const period = 6800;

// All strands follow the same loop. Reduce the displacement for reduced motion.
function strand(i: number, phase: number, amplitude = 1) {
  const sway = amplitude * Math.sin(phase);
  const lift = amplitude * (1 - Math.cos(phase));
  const left = 25 + i * .7;
  const bend = 102 - i * 5 - 21 * lift + (i - 10) * .6 * sway;
  const middle = 17 + i * 1.5 + 5 * sway - (i - 10) * .23 * lift;
  const right = 62 - i * 4 + 12 * lift - 8 * sway;

  return `M1 ${left} C63 ${left + 5 * sway} ${58 + 8 * sway} ${bend} ${137 + 20 * sway} ${middle} S${215 + 6 * sway} ${right} 299 ${27 + i * .48}`;
}

export function Wave() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const paths = svg.querySelectorAll("path");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let elapsed = 0;

    function tick(now: number) {
      if (previous) elapsed = (elapsed + now - previous) % period;
      previous = now;
      const phase = 2 * Math.PI * elapsed / period;
      const amplitude = reduced.matches ? .55 : 1;
      paths.forEach((path, i) => {
        path.setAttribute("d", strand(i, phase, amplitude));
        path.setAttribute("opacity", String(.32 + i * .021 + .19 * Math.sin(phase * 2 - i * .28)));
      });
      frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={ref} className="lab-wave" viewBox="0 0 300 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".85">
      {Array.from({ length: 21 }, (_, i) => (
        <path key={i} opacity={0.24 + i * 0.026} d={strand(i, 0)} />
      ))}
    </svg>
  );
}

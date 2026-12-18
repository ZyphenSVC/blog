"use client";

import { useState } from "react";
import Link from "next/link";
import { add, affinePoints, cycle, fields, negate, pointText, type Field, type Point } from "@/lib/lab/curve";
import { Introduction, Options } from "../Controls";
import { Plot } from "./Plot";

const operations = ["Add points", "Multiply"] as const;
const targets = ["P", "Q"] as const;
const initialP = { x: 6, y: 3 };
const initialQ = { x: 13, y: 7 };

function PointSelect({ name, point, points, setPoint }: {
  name: "P" | "Q"; point: Point; points: Point[]; setPoint: (point: Point) => void;
}) {
  return (
    <label className="lab-point-selection">
      <span className={name === "P" ? "plot-p" : "plot-q"}>{name}</span>
      <select aria-label={`Point ${name}`} value={pointText(point)}
        onChange={e => setPoint(points.find(pt => pointText(pt) === e.target.value) ?? null)}>
        {points.map(pt => <option key={pointText(pt)}>{pointText(pt)}</option>)}
        <option value="∞">∞</option>
      </select>
    </label>
  );
}

function Steps({ p, P, Q }: { p: Field; P: Point; Q: Point }) {
  const sum = add(P, Q, p);
  if (!P || !Q || sum.kind === "identity") {
    return <p>The point at infinity (∞) is the additive identity. Adding it leaves the other point unchanged.</p>;
  }
  if (sum.kind === "vertical") {
    return <p>The line is vertical. The points share an x-coordinate and their y-coordinates sum to 0 modulo {p}.
      They are inverses, so their sum is ∞. This includes doubling a point with y = 0.</p>;
  }

  const { slope, rise, run, reciprocal, result } = sum;
  const fraction = sum.kind === "double"
    ? `(3 × ${P.x}² + 2) / (2 × ${P.y})`
    : `(${Q.y} − ${P.y}) / (${Q.x} − ${P.x})`;
  return (
    <>
      <p>{sum.kind === "double" ? "P and Q coincide, so we use the tangent." : "Take the line through P and Q."}{" "}
        The small squares mark its points modulo {p}. Reflect the third intersection {pointText(negate(result,p))} by negating its y-coordinate to get the sum.</p>
      <ol className="lab-calculation">
        <li><span>Slope</span>m = {fraction} ≡ {rise} × {reciprocal} ≡ {slope}</li>
        <li><span>Result x</span>x = {slope}² − {P.x} − {Q.x} ≡ {result.x}</li>
        <li><span>Result y</span>y = {slope} × ({P.x} − {result.x}) − {P.y} ≡ {result.y}</li>
      </ol>
      <p>All three steps use arithmetic modulo {p}. Division by {run} means multiplication by {reciprocal}, since {run} × {reciprocal} ≡ 1.</p>
    </>
  );
}

export function Playground() {
  const [p, setField] = useState<Field>(17);
  const [operation, setOperation] = useState<(typeof operations)[number]>("Add points");
  const [target, setTarget] = useState<(typeof targets)[number]>("P");
  const [P, setP] = useState<Point>(initialP);
  const [Q, setQ] = useState<Point>(initialQ);
  const [k, setK] = useState(3);
  const adding = operation === "Add points";
  const points = affinePoints(p);
  const sum = add(P, Q, p);
  const multiples = cycle(P, p);
  const result = adding ? sum.result : multiples[k % multiples.length];
  const quantity = adding ? "P + Q" : k + "P";
  const maxScalar = 2 * (points.length + 1);

  function chooseField(field: Field) {
    const available = affinePoints(field);
    setField(field);
    setP(field === 17 ? initialP : available[2]);
    setQ(field === 17 ? initialQ : available[available.length - 3]);
    setK(3);
    setTarget("P");
  }

  return (
    <>
      <Introduction title="How do points add over a finite field?" reset={() => {
        chooseField(17);
        setOperation("Add points");
      }}>
        Pick a prime and explore the elliptic curve y² = x³ + 2x + 2. Each selectable point solves the equation modulo that prime.
      </Introduction>
      <section className="lab-panel lab-split lab-curve" aria-label="Elliptic curve playground">
        <div className="lab-controls">
          <Options label="Field prime" choices={fields} value={p} onChange={chooseField} />
          <Options label="Operation" choices={operations} value={operation} onChange={setOperation}
            format={mode => mode === "Add points" ? "Add P + Q" : "Multiply kP"} />
          <div className="lab-point-selects">
            <PointSelect name="P" point={P} points={points} setPoint={setP} />
            {adding && <PointSelect name="Q" point={Q} points={points} setPoint={setQ} />}
          </div>
          {adding ? (
            <div className="lab-quick">
              <button type="button" onClick={() => setQ(P)}>Double P</button>
              <button type="button" onClick={() => setQ(negate(P, p))}>Set Q = −P</button>
            </div>
          ) : (
            <div className="lab-scalar">
              <label htmlFor="multiplier">Scalar k <b>{k}</b></label>
              <div>
                <button type="button" aria-label="Decrease scalar" disabled={!k} onClick={() => setK(k-1)}>−</button>
                <input type="range" id="multiplier" min="0" max={maxScalar} value={k} onChange={e => setK(e.target.valueAsNumber)} />
                <button type="button" aria-label="Increase scalar" disabled={k === maxScalar} onClick={() => setK(k+1)}>+</button>
              </div>
            </div>
          )}
          <div className="lab-result" aria-live="polite" aria-atomic="true">
            <strong>{quantity} = {pointText(result)}</strong>
            <p>{!result ? "Point at infinity" : `On the curve modulo ${p}`}</p>
          </div>
        </div>
        <figure className="lab-figure">
          <div className="lab-plot-tools">
            <span className="lab-math">y² ≡ x³ + 2x + 2 (mod {p})</span>
            {adding && <Options label="Set point" choices={targets} value={target} onChange={setTarget} />}
          </div>
          <Plot key={p} p={p} points={points} P={P} Q={adding ? Q : null} result={result}
            slope={adding && "slope" in sum ? sum.slope : undefined} vertical={adding && sum.kind === "vertical"}
            target={adding ? target : "P"} pick={pt => {
              if (!adding || target === "P") setP(pt);
              else setQ(pt);
              if (adding) setTarget(target === "P" ? "Q" : "P");
            }} />
          <figcaption className="lab-legend">
            <span><i className="plot-p" />P {pointText(P)}</span>
            {adding && <span><i className="plot-q" />Q {pointText(Q)}</span>}
            <span><i className="plot-result" />{quantity} {pointText(result)}</span>
          </figcaption>
        </figure>
      </section>

      <section className="lab-section">
        {adding ? (
          <>
            <h3>Work through the addition</h3>
            <Steps p={p} P={P} Q={Q} />
          </>
        ) : (
          <>
            <h3>One cycle of multiples</h3>
            <p>Start at ∞ and add P at each step. The first return to ∞ takes {multiples.length} {multiples.length === 1 ? "step" : "steps"}.
              {" "}So {k}P = {k >= multiples.length && <>{k % multiples.length}P = </>}{pointText(result)}. Pick any step to revisit it.</p>
            <div className="lab-cycle">
              {[...multiples, null].map((pt, i) => (
                <button key={i} type="button" onClick={() => setK(i)}
                  aria-pressed={i === (k > multiples.length ? k % multiples.length : k)}>
                  <span>{i}P</span>{pointText(pt)}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      <div className="lab-note">
        <h3>Why the dots are separate</h3>
        <p>Over the finite field with {p} elements, every coordinate is an integer from 0 to {p-1}.
          Arithmetic wraps around at {p}. The curve has {points.length} coordinate pairs and one extra point, ∞.
          The small fields here make it possible to see the entire group.</p>
        <div className="lab-links"><Link href="/notes/isogeny-reading-group">Isogeny reading group notes →</Link></div>
      </div>
    </>
  );
}

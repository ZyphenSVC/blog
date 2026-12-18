"use client";

import Link from "next/link";
import { useState } from "react";
import { benchmark, circuitComparison, comparisons, flipRate, offsets, scales, type Offset, type Scale } from "@/lib/lab/benchmark";
import { Introduction, Metrics, Options } from "./Controls";

function power(k: number) {
  return <>2<sup>−{k}</sup></>;
}

function scientific(value: number) {
  const [mantissa, exponent] = value.toExponential(2).split("e");
  return <>{mantissa} × 10<sup>{exponent.replace("-", "−")}</sup></>;
}

export function Inference() {
  const [scale, setScale] = useState<Scale>(40);
  const [offset, setOffset] = useState<Offset>(26);
  const flips = benchmark[scale].flips[offset];

  function select(bits: Scale, distance: Offset) {
    setScale(bits);
    setOffset(distance);
  }

  return (
    <>
      <Introduction title="When does CKKS change a prediction?" reset={() => select(40, 26)}>
        Explore my CKKS inference benchmark. A flip means the encrypted and plaintext versions of the same classifier disagree.
      </Introduction>
      <section className="lab-panel lab-split" aria-label="Encrypted inference benchmark">
        <div className="lab-controls">
          <Options label="Scale modulus" choices={scales} value={scale} onChange={setScale}
            format={bits => `${bits} bits`} />
          <Options label="Distance from decision boundary" choices={offsets} value={offset} onChange={setOffset}
            format={power} />
          <div className="lab-axis-hint"><span>Farther</span><span>Closer</span></div>
          <div className="lab-error">
            <div>Mean absolute score error</div>
            <strong>{scientific(benchmark[scale].ordinaryMAE)}</strong>
            <p>Measured on the same 128 ordinary inputs at each scale, separately from the boundary tests.</p>
          </div>
        </div>
        <figure className="lab-flips">
          <div className="lab-readout" aria-live="polite" aria-atomic="true">
            <div><strong>{flipRate(flips)}</strong> <span>flip rate</span></div>
            <span>{flips} / {comparisons} predictions</span>
          </div>
          <div className="lab-dots" aria-hidden="true">
            {Array.from({ length: comparisons }, (_, i) => <i key={i} className={i < flips ? "changed" : undefined} />)}
          </div>
          <figcaption>
            <div className="lab-legend">
              <span><i className="changed" /> Flipped <b>{flips}</b></span>
              <span><i /> Matched <b>{comparisons - flips}</b></span>
            </div>
            <p>32 inputs × 5 fresh encryptions. Dots are grouped by outcome.</p>
          </figcaption>
        </figure>
      </section>

      <section className="lab-section">
        <h3>Balanced circuit · depth budget 3</h3>
        <p>Select a recorded OpenFHE measurement to plot its flip rate. Try 50 bits at {power(26)}, then move closer to {power(34)}.</p>
        <table className="lab-table">
          <caption className="sr-only">Prediction flips out of 160 comparisons for each scale modulus and input distance</caption>
          <thead><tr><th scope="col">Scale</th>{offsets.map(k => <th scope="col" key={k}>{power(k)}</th>)}</tr></thead>
          <tbody>{scales.map(bits => (
            <tr key={bits}>
              <th scope="row">{bits} bits</th>
              {offsets.map(k => {
                const count = benchmark[bits].flips[k];
                return (
                  <td key={k}>
                    <button type="button" onClick={() => select(bits, k)} aria-pressed={bits === scale && k === offset}
                      aria-label={`${bits} bits, distance 2 to the minus ${k}, ${count} flips out of ${comparisons}`}>
                      <span style={{ width: flipRate(count) }} />{flipRate(count)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}</tbody>
        </table>
      </section>
      <section className="lab-section" id="methodology">
        <h3>How I ran the benchmark</h3>
        <p>I fitted a threshold <span className="lab-math">t ≈ 0.06241</span> using 1,024 training pairs. For each test pair I computed
          <span className="lab-math"> (x + y)⁴ − t</span> in plaintext and under CKKS. A score of zero or higher means yes.
          I decrypted each encrypted score and checked whether both predictions landed on the same side of zero.</p>
        <Metrics items={[
          { label: "Test batch", value: "256 pairs", detail: "128 ordinary pairs and 32 constructed pairs at each of four distances from the boundary." },
          { label: "Encrypted evaluations", value: "60 batches", detail: "Three scale settings × two depth budgets (3 and 4) × two circuits × five repetitions." },
          { label: "Recorded scores", value: "15,360", detail: "The same 256 pairs recur across all 60 evaluations. Each repetition uses fresh encryption." },
        ]} />
        <p>Distance here measures how far |x + y| is from the fourth root of t. I placed pairs just inside and outside that boundary,
          where a small approximation error can change the sign. Each cell above summarizes 32 such pairs encrypted five times.</p>
      </section>
      <section className="lab-section" id="results">
        <h3>Two circuits, one classifier</h3>
        <p>This comparison holds the scale at 40 bits and the depth budget at 3. For z = x + y, the balanced circuit squares twice.
          The serial circuit squares once and multiplies by z twice more. Both compute z⁴ before subtracting t.</p>
        <div className="lab-panel circuit-results">
          <table>
            <caption className="sr-only">Measured label changes and median encrypted evaluation time at 40 bits and depth budget 3</caption>
            <thead><tr><th scope="col">Circuit</th><th scope="col">Ordinary<br />flips</th><th scope="col">Flips at<br />{power(26)}</th><th scope="col">Median per batch</th></tr></thead>
            <tbody>{circuitComparison.map(row => (
              <tr key={row.name}>
                <th scope="row">{row.name}<small>{row.expression}</small></th>
                <td>{row.ordinary}/640</td><td>{row.boundary}/{comparisons}</td>
                <td><strong>{row.medianMs} ms</strong><span aria-hidden="true" style={{ width: row.medianMs / 25 * 100 + "%" }} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p>The balanced circuit saved 8.21 ms per packed batch at the median. I timed encrypted arithmetic separately from encryption and decryption.
          The six-flip difference comes from just 32 distinct boundary inputs, so it tells us little about which circuit would be more reliable on new inputs.</p>
      </section>
      <div className="lab-note">
        <h3>What the results cover</h3>
        <p>The interactive plot uses published summaries. Its flip rates describe deliberately difficult inputs.
          Estimating a real workload’s flip rate would require knowing how often its inputs fall this close to the boundary.</p>
        <div className="lab-links">
          <Link href="/blog/2026/11/25">Benchmark walkthrough →</Link>
          <a href="https://murderkernel.com/research/ckks-inference/">Published data ↗</a>
        </div>
      </div>
    </>
  );
}

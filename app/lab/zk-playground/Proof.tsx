"use client";

import { useState } from "react";
import {
  colors, commitRound, conflict, detectionChance, edgeName, nextColor,
  randomEdge, valid, verifyEdge, vertex, wheel, type Edge,
} from "@/lib/lab/coloring";
import { Introduction } from "../Controls";
import { Graph } from "./Graph";

type Round = Awaited<ReturnType<typeof commitRound>>;
type Verdict = Awaited<ReturnType<typeof verifyEdge>>;

const stages = ["Color", "Challenge", "Open", "Result"];

export function Proof() {
  const [session, setSession] = useState(0);
  return (
    <>
      <Introduction title="Zero-knowledge playground" reset={() => setSession(session + 1)}>
        Can you convince someone that every pair of neighbors has different colors while revealing just two vertices per round?
      </Introduction>
      <Experiment key={session} />
    </>
  );
}

function Experiment() {
  const [coloring, setColoring] = useState(valid);
  const [round, setRound] = useState<Round>();
  const [edge, setEdge] = useState<Edge>();
  const [verdict, setVerdict] = useState<Verdict>();
  const [alter, setAlter] = useState(false);
  const [counts, setCounts] = useState({ accepted: 0, rejected: 0 });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [trials, setTrials] = useState(12);
  const stage = verdict ? 3 : edge ? 2 : round ? 1 : 0;
  const clashes = wheel.filter(([a,b]) => coloring[a] === coloring[b]).length;
  const number = counts.accepted + counts.rejected + (verdict ? 0 : 1);

  function paint(i: number) {
    setColoring(coloring.map((color, id) => id === i ? nextColor(color) : color));
  }

  async function commit() {
    if (!crypto.subtle) {
      setError("This experiment needs Web Crypto. Open the lab over HTTPS or on localhost.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const fresh = await commitRound(coloring);
      setEdge(undefined);
      setVerdict(undefined);
      setAlter(false);
      setRound(fresh);
    } catch {
      setError("The browser could not create commitments. Please try again.");
    } finally {
      setPending(false);
    }
  }

  function opening(id: number) {
    if (!round || !edge?.includes(id)) return;
    const saved = round.openings[id];
    return alter && id === edge[0] ? { ...saved, color: nextColor(saved.color) } : saved;
  }

  function shown(id: number) {
    return round ? opening(id)?.color : coloring[id];
  }

  async function verify() {
    if (!round || !edge) return;
    const left = opening(edge[0]);
    const right = opening(edge[1]);
    if (!left || !right) return;
    setPending(true);
    setError("");
    try {
      const result = await verifyEdge(round.hashes, edge, left, right);
      setVerdict(result);
      setCounts({
        accepted: counts.accepted + Number(result.accepted),
        rejected: counts.rejected + Number(!result.accepted),
      });
    } catch {
      setError("The browser could not check the commitments. Please try again.");
    } finally {
      setPending(false);
    }
  }

  function edit() {
    setRound(undefined);
    setEdge(undefined);
    setVerdict(undefined);
    setCounts({ accepted: 0, rejected: 0 });
    setAlter(false);
    setError("");
  }

  const message = !verdict ? "" : !verdict.matchA || !verdict.matchB
    ? "A revealed color and salt do not match the commitment. The verifier rejects this opening."
    : verdict.different
      ? "Both hashes match and the colors differ. This checks one edge. Another edge could still have a conflict."
      : "Both hashes match, but the endpoints have the same color. The verifier found a conflict.";

  return (
    <>
      <section className="lab-panel lab-split proof" aria-label="Three-coloring proof">
        <div className="lab-controls">
          <ol className="proof-stages">
            {stages.map((label,i) => (
              <li key={label} aria-current={stage === i ? "step" : undefined}>{label}</li>
            ))}
          </ol>
          <div className="proof-round">Round {number} · {stage === 0 ? "Prover" : "Verifier"}</div>
          <div aria-live="polite">
            {!round ? <>
              <h3>Choose a coloring</h3>
              <p>Click a vertex to change its color. Adjacent vertices should differ. Try a preset or make your own.</p>
            </> : !edge ? <>
              <h3>Pick one edge</h3>
              <p>All seven colors are sealed. Select a line on the graph or let the verifier pick uniformly at random.</p>
            </> : !verdict ? <>
              <h3>Inspect edge {edgeName(edge)}</h3>
              <p>The prover reveals two colors and their salts. Verify that both commitments match and the colors differ.</p>
            </> : <>
              <h3 className={verdict.accepted ? "proof-pass" : "proof-fail"}>
                {verdict.accepted ? "Accepted" : "Rejected"} · {edgeName(edge)}
              </h3>
              <p>{message}</p>
            </>}
          </div>
          {!round && <>
            <div className="lab-quick">
              <button type="button" disabled={pending} onClick={() => setColoring(valid)}>Valid coloring</button>
              <button type="button" disabled={pending} onClick={() => setColoring(conflict)}>One conflict</button>
            </div>
            <p className="proof-status" aria-live="polite">{clashes ? `${clashes} conflicting ${clashes === 1 ? "edge" : "edges"}` : "All 12 edges connect different colors."}</p>
          </>}
          {edge && <div className="proof-endpoints">
            {edge.map((id,i) => {
              const value = opening(id)!;
              const matches = i === 0 ? verdict?.matchA : verdict?.matchB;
              return (
                <div key={id}>
                  <span data-color={value.color}>{vertex(id)} · {colors[value.color]}</span>
                  <span>{matches === undefined ? "Opened" : matches ? "Hash matches" : "Hash mismatch"}</span>
                </div>
              );
            })}
          </div>}
          {edge && !verdict && <label className="proof-tamper">
            <input type="checkbox" checked={alter} disabled={pending} onChange={e => setAlter(e.target.checked)} />
            Change {vertex(edge[0])}’s color after opening
          </label>}
          <div className="proof-actions">
            {!round || verdict ? (
              <button type="button" disabled={pending} onClick={commit}>{!round ? "Commit colors" : "Commit next round"} →</button>
            ) : !edge ? (
              <button type="button" onClick={() => setEdge(randomEdge())}>Pick a random edge →</button>
            ) : (
              <button type="button" disabled={pending} onClick={verify}>Verify opening →</button>
            )}
            {round && <button type="button" disabled={pending} onClick={edit}>Edit coloring</button>}
          </div>
          {error && <p className="proof-fail" role="alert">{error}</p>}
          <div className="proof-score">
            <span>{counts.accepted} accepted</span><span>{counts.rejected} rejected</span>
          </div>
        </div>
        <Graph shown={shown} selected={edge}
          paint={!round && !pending ? paint : undefined}
          challenge={stage === 1 ? setEdge : undefined} />
      </section>
      {round && (
        <section className="lab-section">
          <h3>Verifier’s transcript</h3>
          <p>Each commitment is the SHA-256 hash of a vertex, its shuffled color and a fresh 128-bit salt. Expand a row to inspect the hash.</p>
          <div className="proof-hashes">
            {round.hashes.map((hash, id) => {
              const value = opening(id);
              return (
                <details key={hash}>
                  <summary>
                    <strong>{vertex(id)}</strong>
                    <code>{hash.slice(0, 14)}…</code>
                    <span data-color={value?.color}>{value ? colors[value.color] : "Sealed"}</span>
                  </summary>
                  <p>Published commitment</p><code>{hash}</code>
                  {value && <><p>Revealed input to SHA-256 (UTF-8, colors numbered from zero)</p>
                    <code>zk-color-v1|{vertex(id)}|{value.color}|{value.salt}</code></>}
                </details>
              );
            })}
          </div>
        </section>
      )}
      <section className="lab-section">
        <h3>How much can one challenge catch?</h3>
        <p>Suppose one of the 12 edges has a conflict in every round. With independent, uniform challenges, the chance of missing it each time is 11/12. Try changing the number of rounds.</p>
        <div className="proof-odds lab-panel">
          <div>
            <label htmlFor="zk-trials">Random challenges <strong>{trials}</strong></label>
            <input type="range" id="zk-trials" min="1" max="60" value={trials} onChange={e => setTrials(e.target.valueAsNumber)} />
          </div>
          <div aria-live="polite">
            <strong>{(100*detectionChance(trials)).toFixed(2)}%</strong> chance of catching it
            <p className="lab-math">1 − (11/12)<sup>{trials}</sup></p>
          </div>
        </div>
      </section>
      <div className="lab-note">
        <h3>Why shuffle the colors?</h3>
        <p>The prover randomly permutes the three color names before each commitment. Two different colors stay different.
          For a valid coloring, any chosen edge shows a random pair of distinct colors. The prover opens just one edge, then reshuffles and commits again so the verifier can’t assemble the original coloring from successive rounds.</p>
        <p>This teaching demo runs both roles in one browser, so its private state is inspectable. A real prover keeps the coloring and unopened salts separate from the verifier.</p>
        <div className="lab-links"><a href="https://crypto.stanford.edu/cs355/18sp/lec3.pdf#page=6">Read about three-coloring proofs ↗</a></div>
      </div>
    </>
  );
}

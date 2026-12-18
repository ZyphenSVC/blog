"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { compareWalks, type RouteMode } from "@/lib/lab/routes";
import { streets, vertices } from "@/public/maps/athens.json";
import { Introduction, Metrics, Options } from "../Controls";
import { StreetMap, actions, type Action } from "./StreetMap";

const modes = ["Loop", "Shortest path"] as const;
const distance = (m: number) => m < 1000 ? m + " m" : (m / 1000).toFixed(2) + " km";

function Location({ label, value, change }: { label: string; value: number; change: (id: number) => void }) {
  return (
    <label className="street-select">
      {label}
      <select value={value} onChange={e => change(Number(e.target.value))}>
        {vertices.map((v,i) => <option key={i} value={i}>{v.name}</option>)}
      </select>
    </label>
  );
}

export function EulerNav() {
  const [a, setA] = useState(22);
  const [b, setB] = useState(6);
  const [mode, setMode] = useState<RouteMode>("Loop");
  const [action, setAction] = useState<Action>("Move A");
  const [blocked, setBlocked] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const loop = mode === "Loop";
  const walks = compareWalks(streets, a, b, blocked);
  const route = loop ? walks.loop : walks.path;
  const meters = loop ? walks.circuit : walks.oneWay;
  const returning = route.findIndex(edge => edge.to === b) + 1;

  useEffect(() => {
    if (!playing || step === null) return;
    const timer = window.setTimeout(() => {
      if (step < route.length - 1) setStep(step + 1);
      else {
        setStep(null);
        setPlaying(false);
      }
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [playing, route.length, step]);

  function focusStep(index: number | null = null) {
    setPlaying(false);
    setStep(index);
  }

  function choose(point: number, target: Action) {
    focusStep();
    if (target === "Move A") {
      if (point === b) setB(a);
      setA(point);
      setAction("Move B");
    } else {
      if (point === a) setA(b);
      setB(point);
      setAction("Move A");
    }
  }

  function reset() {
    setA(22);
    setB(6);
    setAction("Move A");
    setMode("Loop");
    setBlocked([]);
    focusStep();
  }

  function toggle(id: number) {
    focusStep();
    setBlocked(blocked.includes(id) ? blocked.filter(n => n !== id) : [...blocked, id]);
  }

  return (
    <>
      <Introduction title="EulerNav" reset={reset}>
        Can you visit B and get back to A without walking the same block twice? Try it on the streets of downtown Athens.
      </Introduction>
      <section className="lab-panel lab-split route-panel" aria-label="EulerNav route planner">
        <div className="lab-controls">
          <Options label="Route" choices={modes} value={mode} onChange={value => { setMode(value); focusStep(); }} />
          <Location label="A · Start" value={a} change={id => choose(id, "Move A")} />
          <Location label={loop ? "B · Visit" : "B · Finish"} value={b} change={id => choose(id, "Move B")} />
          <Options label="Map tool" choices={actions} value={action} onChange={setAction} />
          <p className="street-hint">{action === "Closures" ? "Select a street segment to close or reopen it." : `Select an intersection to move ${action.slice(-1)}.`}</p>
          {blocked.length > 0 && (
            <button type="button" className="route-clear" onClick={() => { setBlocked([]); focusStep(); }}>
              Clear {blocked.length} {blocked.length === 1 ? "closure" : "closures"}
            </button>
          )}
          <div className="lab-result" aria-live="polite">
            {route.length ? <>
              <strong>{distance(meters)}</strong>
              <p>{step === null ? `${route.length} ${route.length === 1 ? "block" : "blocks"}` : `Block ${step + 1} / ${route.length}`} · {loop ? "A → B → A" : "A → B"}</p>
            </> : loop && walks.path.length ? <>
              <strong>No loop</strong>
              <p>Returning would repeat a block. Try the shortest path or move a marker.</p>
            </> : <>
              <strong>No path</strong><p>Reopen a street or choose different intersections.</p>
            </>}
          </div>
        </div>
        <div className="street-display">
          <StreetMap a={a} b={b} route={route} blocked={blocked} action={action} step={step} choose={id => choose(id, action)} toggle={toggle} />
          <div className="street-playback">
            <div className="lab-legend">
              <span><i className="plot-p" />A → B</span>
              {loop && <span><i className="plot-q" />B → A</span>}
            </div>
            <button className="lab-reset" type="button" disabled={!route.length} onClick={() => {
              if (!playing && (step === null || step === route.length - 1)) setStep(0);
              setPlaying(!playing);
            }}>{playing ? "Pause" : step !== null && step < route.length - 1 ? "Resume" : "Trace route"}</button>
          </div>
        </div>
      </section>
      <section className="lab-section" id="comparison">
        <h3>What does it cost to avoid retracing a block?</h3>
        <p>Both walks use the same endpoints and closures. Move either marker or close a block to compare the round trips.</p>
        <Metrics items={[
          { label: "Out and back", value: walks.path.length ? distance(2 * walks.oneWay) : "No path",
            detail: walks.path.length ? `Walk the shortest path twice, ${walks.oneWay} m each way.` : "The endpoints are disconnected." },
          { label: "No repeated blocks", value: walks.loop.length ? distance(walks.circuit) : "No loop",
            detail: walks.loop.length ? `${walks.outbound} m to B and ${walks.circuit - walks.outbound} m back to A.` : "Two routes with no shared block are needed." },
          { label: "Extra distance", value: walks.extra === null ? "—" : walks.extra + " m",
            detail: walks.extra === null ? "A comparison needs both walks." : "Loop length minus twice the shortest one-way distance." },
        ]} />
      </section>
      {route.length > 0 && (
        <section className="lab-section">
          <h3>Route by block</h3>
          <p>Choose a block to highlight it on the map. Select it again to see the whole walk.</p>
          <ol className="street-steps">
            {route.map((edge, index) => (
              <li key={edge.id}>
                <button type="button" data-return={index >= returning} aria-pressed={step === index}
                  onClick={() => focusStep(step === index ? null : index)}>
                  <span>{index+1}</span>
                  <span>{streets[edge.id].street} <small>to {vertices[edge.to].name}</small></span>
                  <span>{streets[edge.id].meters} m</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className="lab-note">
        <h3>From a street map to a circuit</h3>
        <p>I originally built EulerNav in Java. This TypeScript version turns intersections into vertices and street segments into edges weighted by length. A closure removes both directions of one edge.</p>
        <p><strong>Shortest path.</strong> Dijkstra’s algorithm starts at A and visits the nearest unsettled intersection at each step.
          When a shorter way to a neighbor appears, it updates that neighbor’s distance and remembers the preceding block. Following those blocks back from B gives the route.</p>
        <p><strong>Loop.</strong> Simply deleting the shortest path can strand the walker. A second search lets a street on the first path run backwards to cancel that choice.
          This finds two paths with no shared blocks and minimum combined length. Their union has even degree at every vertex.
          Hierholzer’s algorithm joins the selected edges into an Eulerian circuit. Use <strong>Trace route</strong> to follow it one block at a time.</p>
        <p>The map uses {vertices.length} intersections and {streets.length} street segments from OpenStreetMap, captured December 18, 2026.
          Only the highlighted network of connected dots participates in routing. Each block counts as a two-way edge, rounded to the nearest meter.
          This graph exercise omits crossing restrictions, sidewalk access and live conditions.</p>
        <div className="lab-links">
          <Link href="/blog/2022/04/24/applied-combinatorics/10/26">Original project notes →</Link>
          <a href="https://www.openstreetmap.org/#map=17/33.9592/-83.3760">View on OpenStreetMap ↗</a>
          <a href="/maps/athens.json" download>Download map data</a>
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0 ↗</a>
        </div>
      </div>
    </>
  );
}
